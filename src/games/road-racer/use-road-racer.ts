import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { createTouchInput } from '../action/touch-input';
import { useGameLoop } from '../action/use-game-loop';
import { usePause } from '../action/use-pause';
import { getStageResults, recordStageResult, useStageResults } from '../stage-progress';
import { useStageSession } from '../stage-session';
import { getSessionStartStage } from '../stage-start';
import { getNextStage, getStageNumber, isStageUnlocked, passedStages, type StarCount } from '../stages';
import { loadDriver, saveDriver } from './driver-choice';
import { playRoadRacerFeedback } from './feedback';
import { RACER_WORLD_SIZE, RIVAL_COUNT, viewHeightFor } from './physics';
import { DEV_UNLOCK_ALL_STAGES, QUALIFY_STARS, ROAD_RACER_GAME_ID, ROAD_RACER_STAGES, findRoadRacerStage } from './stages';
import { stepRoadRacer } from './step';
import { createRaceWorld, type Driver, type RaceEvent, type RacePhase, type SpeedState } from './world';

// 화면(React)에 보여 줄 상태. 매 프레임 바뀌는 값(위치 등)은 캔버스가 직접 그리고, 여기에는 사건으로 바뀌는 것만 둔다
type RoundState = {
  stageId: string;
  number: number;
  phase: RacePhase;
  time: number;
  // 출발 세기 글자 (3, 2, 1, 출발), 바뀔 때마다 번호가 올라가 배너가 새로 뜬다
  countText: string | null;
  countKey: number;
  // 지금 순위, 결승 결과 (순위·기록·별)
  rank: number;
  result: { rank: number; time: number; stars: StarCount } | null;
  // 모아 둔 부스터 캔 수
  boostCans: number;
  // 속도계 (0.1초마다 고침)
  speed: number;
  speedState: SpeedState;
};

function createRoundState(stageId: string, number: number): RoundState {
  return { stageId, number, phase: 'countdown', time: 0, countText: null, countKey: 0, rank: RIVAL_COUNT + 1, result: null, boostCans: 0, speed: 0, speedState: 'normal' };
}

// 로드 레이서 진행 상태: 코스 고르기, 게임 반복, 사건(출발 세기·시간·결승) 처리, 일시정지, 다시 하기.
export function useRoadRacer(goText: string) {
  const bestResults = useStageResults(ROAD_RACER_GAME_ID);
  const session = useStageSession();
  const [round, setRound] = useState<RoundState>(() =>
    createRoundState(getSessionStartStage(ROAD_RACER_STAGES, passedStages(getStageResults(ROAD_RACER_GAME_ID), QUALIFY_STARS), session).id, 0)
  );
  const stage = findRoadRacerStage(round.stageId);
  // 세계 세로 길이: 도로 화면 칸의 크기를 재서 빈 곳을 꽉 채운다
  const [viewHeight, setViewHeight] = useState(RACER_WORLD_SIZE.height);
  // 내 차 운전사 (겉모습만, 기기에 저장)
  const [driver, setDriver] = useState<Driver>(loadDriver);
  const world = useSharedValue(createRaceWorld(stage.config, viewHeight, driver));
  const input = useSharedValue(createTouchInput());
  const { paused, pause, resume } = usePause();
  const effectivePaused = paused && round.phase !== 'finished';

  const handleEvents = (events: RaceEvent[]) => {
    for (const event of events) {
      playRoadRacerFeedback(event);
      switch (event.type) {
        case 'can':
        case 'boost':
          setRound((current) => ({ ...current, boostCans: event.count }));
          break;
        case 'count':
          setRound((current) => ({ ...current, countText: `${event.number}`, countKey: current.countKey + 1 }));
          break;
        case 'go':
          setRound((current) => ({ ...current, phase: 'racing', countText: goText, countKey: current.countKey + 1 }));
          break;
        case 'clock':
          setRound((current) => ({ ...current, time: event.time, speed: event.speed, speedState: event.speedState }));
          break;
        case 'rank':
          setRound((current) => ({ ...current, rank: event.rank }));
          break;
        case 'finish': {
          // 순위로 별, 같은 별이면 기록(0.1초 단위)이 빠를수록 좋은 기록
          const stars = stage.stars[event.rank - 1] ?? 1;
          recordStageResult(ROAD_RACER_GAME_ID, { stageId: stage.id, stars, score: Math.round(event.time * 10) });
          setRound((current) => ({
            ...current,
            phase: 'finished',
            time: event.time,
            rank: event.rank,
            result: { rank: event.rank, time: event.time, stars },
          }));
          break;
        }
      }
    }
  };

  useGameLoop({ world, input, step: stepRoadRacer, running: !effectivePaused, onEvents: handleEvents });

  // 코스를 처음부터 새로 시작한다
  const startStage = (stageId: string, nextDriver: Driver = driver) => {
    world.set(createRaceWorld(findRoadRacerStage(stageId).config, viewHeight, nextDriver));
    input.set(createTouchInput());
    setRound((current) => createRoundState(stageId, current.number + 1));
    resume();
  };

  // 도로 화면 칸의 크기가 정해지거나 바뀌면 세계 세로 길이를 맞춘다 (달리던 판은 그대로 이어진다)
  const onCanvasLayout = (event: LayoutChangeEvent) => {
    const next = viewHeightFor(event.nativeEvent.layout);
    if (next === viewHeight) return;
    setViewHeight(next);
    world.modify((current) => {
      'worklet';
      current.viewHeight = next;
      return current;
    });
  };

  const selectStage = (stageId: string) => {
    // 등급이 모자란 코스(무료 맛보기 밖)는 구독 안내를 띄운다
    if (!session.canPlayStage(ROAD_RACER_STAGES.findIndex((item) => item.id === stageId))) {
      session.showSubscribeGuide();
      return;
    }
    if (!DEV_UNLOCK_ALL_STAGES && !isStageUnlocked(ROAD_RACER_STAGES, passedStages(bestResults, QUALIFY_STARS), stageId)) return;
    startStage(stageId);
  };

  // 운전사를 바꾸면 저장하고 이 코스를 처음부터 다시 (출발 전·결승 뒤·일시정지 때만 고를 수 있다)
  const selectDriver = (next: Driver) => {
    if (next === driver) return;
    setDriver(next);
    saveDriver(next);
    startStage(stage.id, next);
  };

  const nextStage = getNextStage(ROAD_RACER_STAGES, stage.id);

  return {
    stage,
    courseNumber: getStageNumber(ROAD_RACER_STAGES, stage.id) ?? 1,
    bestResults,
    world,
    input,
    viewHeight,
    onCanvasLayout,
    roundNumber: round.number,
    phase: round.phase,
    time: round.time,
    countText: round.countText,
    countKey: round.countKey,
    rank: round.rank,
    totalCars: RIVAL_COUNT + 1,
    result: round.result,
    boostCans: round.boostCans,
    speed: round.speed,
    speedState: round.speedState,
    paused: effectivePaused,
    pause,
    resume,
    restart: () => startStage(stage.id),
    selectStage,
    driver,
    selectDriver,
    // 방금 결승한 코스의 다음 코스. 3위 안에 들어 (이번이나 전에) 열려 있을 때만 (마지막이면 null)
    goToNextStage:
      round.phase === 'finished' &&
      nextStage &&
      (DEV_UNLOCK_ALL_STAGES || isStageUnlocked(ROAD_RACER_STAGES, passedStages(bestResults, QUALIFY_STARS), nextStage.id))
        ? () => selectStage(nextStage.id)
        : null,
    // 이번 결과로 다음 코스가 아직 안 열렸는지 (결과 창 안내)
    needsQualify:
      round.phase === 'finished' &&
      nextStage !== null &&
      !isStageUnlocked(ROAD_RACER_STAGES, passedStages(bestResults, QUALIFY_STARS), nextStage.id),
  };
}
