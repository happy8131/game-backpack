import { useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { createTouchInput } from '../action/touch-input';
import { useGameLoop } from '../action/use-game-loop';
import { usePause } from '../action/use-pause';
import { calculateScoreStars } from '../score-stars';
import { getStageResults, recordStageResult, useStageResults } from '../stage-progress';
import { useStageSession } from '../stage-session';
import { getSessionStartStage } from '../stage-start';
import { getNextStage, getStageNumber, isStageUnlocked, type StarCount } from '../stages';
import { playJungleFeedback } from './feedback';
import { START_LIVES } from './physics';
import { countFruits } from './scoring';
import { getJungleBaseScore } from './scoring';
import {
  DEV_UNLOCK_ALL_STAGES,
  findJungleStage,
  isStageBuilt,
  JUNGLE_GAME_ID,
  JUNGLE_STAGES,
  type JungleStage,
} from './stages';
import { stepJungle } from './step';
import { createJungleWorld, type DownReason, type JungleEvent, type JunglePhase } from './world';
import type { HeroKind } from './heroes';
import type { JungleLevel } from './level';
import type { RideKind } from './ride-specs';

// 화면(React)에 보여 줄 상태. 매 프레임 바뀌는 값은 캔버스가 직접 그리고, 여기에는 사건으로 바뀌는 것만 둔다
type RoundState = {
  stageId: string;
  number: number;
  phase: JunglePhase;
  // 남은 목숨 (🎈)
  lives: number;
  score: number;
  // 코코넛을 들고 있는지 (구르기 버튼 모양)
  carrying: boolean;
  // 앞 주인공, 짝이 있는지 (바꾸기 버튼), 탄 동물 (구르기 버튼 모양)
  hero: HeroKind;
  hasPartner: boolean;
  ride: RideKind | null;
  failReason: DownReason | null;
  result: { score: number; fruits: number; hits: number; stars: StarCount } | null;
};

function createRoundState(stageId: string, number: number): RoundState {
  return {
    stageId,
    number,
    phase: 'ready',
    lives: START_LIVES,
    score: 0,
    carrying: false,
    hero: 'bear',
    hasPartner: false,
    ride: null,
    failReason: null,
    result: null,
  };
}

// 아직 코스를 안 만든 칸(4~12)이면 만든 것 중 마지막으로
function playableStage(stage: JungleStage): JungleStage {
  if (isStageBuilt(stage)) return stage;
  const built = JUNGLE_STAGES.filter(isStageBuilt);
  return built[built.length - 1];
}

function levelOf(stage: JungleStage): JungleLevel {
  return playableStage(stage).config.level as JungleLevel;
}

// 정글 모험 진행 상태: 스테이지 열기, 게임 반복, 사건 처리, 일시정지, 다시 하기
export function useJungle() {
  const bestResults = useStageResults(JUNGLE_GAME_ID);
  const session = useStageSession();
  const [round, setRound] = useState<RoundState>(() =>
    createRoundState(
      playableStage(getSessionStartStage(JUNGLE_STAGES, getStageResults(JUNGLE_GAME_ID), session) as JungleStage).id,
      0
    )
  );
  const stage = findJungleStage(round.stageId);
  const level = levelOf(stage);
  const baseScore = getJungleBaseScore(level);
  const world = useSharedValue(createJungleWorld(level));
  const input = useSharedValue(createTouchInput());
  const { paused, pause, resume } = usePause();

  const effectivePaused = paused && (round.phase === 'running' || round.phase === 'down');

  const handleEvents = (events: JungleEvent[]) => {
    for (const event of events) {
      playJungleFeedback(event);
      switch (event.type) {
        case 'start':
          resume();
          setRound((current) => ({ ...current, phase: 'running' }));
          break;
        case 'fruit':
        case 'defeat':
          setRound((current) => ({ ...current, score: event.score }));
          break;
        case 'grab':
          setRound((current) => ({ ...current, carrying: true }));
          break;
        case 'throw':
        // 든 코코넛으로 적을 잡으면 깨져서 빈손이 된다
        case 'coconutBreak':
          setRound((current) => ({ ...current, carrying: false }));
          break;
        case 'team':
          // 탔거나 바뀌면 들고 있던 코코넛은 놓친다 (깨짐 사건이 따로 오지만 같이 비워 둔다)
          setRound((current) => ({
            ...current,
            hero: event.hero,
            hasPartner: event.hasPartner,
            ride: event.ride,
            carrying: event.ride !== null ? false : current.carrying,
          }));
          break;
        case 'lifeUp':
          setRound((current) => ({ ...current, lives: event.lives }));
          break;
        case 'down':
          setRound((current) => ({ ...current, phase: 'down', lives: event.lives, score: event.score, carrying: false }));
          break;
        case 'respawn':
          setRound((current) => ({ ...current, phase: 'running' }));
          break;
        case 'fail':
          setRound((current) => ({ ...current, phase: 'failed', lives: 0, failReason: event.reason }));
          break;
        case 'clear': {
          const stars = calculateScoreStars(event.score, baseScore, stage.stars);
          recordStageResult(JUNGLE_GAME_ID, { stageId: stage.id, stars, score: event.score }, true);
          const result = { score: event.score, fruits: event.fruits, hits: event.hits, stars };
          setRound((current) => ({ ...current, phase: 'cleared', score: event.score, carrying: false, result }));
          break;
        }
      }
    }
  };

  useGameLoop({ world, input, step: stepJungle, running: !effectivePaused, onEvents: handleEvents });

  const startStage = (stageId: string) => {
    world.set(createJungleWorld(levelOf(findJungleStage(stageId))));
    input.set(createTouchInput());
    setRound((current) => createRoundState(stageId, current.number + 1));
    resume();
  };

  const selectStage = (stageId: string) => {
    const target = findJungleStage(stageId);
    // 아직 만들지 않은 칸은 눌러도 아무 일 없다
    if (!isStageBuilt(target)) return;
    if (!session.canPlayStage(JUNGLE_STAGES.findIndex((item) => item.id === stageId))) {
      session.showSubscribeGuide();
      return;
    }
    if (!DEV_UNLOCK_ALL_STAGES && !isStageUnlocked(JUNGLE_STAGES, bestResults, stageId)) return;
    startStage(stageId);
  };

  const nextStage = getNextStage(JUNGLE_STAGES, stage.id) as JungleStage | null;
  const canGoNext = round.phase === 'cleared' && nextStage !== null && isStageBuilt(nextStage);

  return {
    stage,
    stageNumber: getStageNumber(JUNGLE_STAGES, stage.id) ?? 1,
    bestResults,
    world,
    input,
    roundNumber: round.number,
    phase: round.phase,
    lives: round.lives,
    score: round.score,
    carrying: round.carrying,
    hero: round.hero,
    hasPartner: round.hasPartner,
    ride: round.ride,
    totalFruits: countFruits(level),
    failReason: round.failReason,
    result: round.result,
    paused: effectivePaused,
    pause,
    resume,
    restart: () => startStage(stage.id),
    selectStage,
    goToNextStage: canGoNext && nextStage ? () => selectStage(nextStage.id) : null,
  };
}
