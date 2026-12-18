import { useMemo, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { createTouchInput } from '../action/touch-input';
import { useGameLoop } from '../action/use-game-loop';
import { usePause } from '../action/use-pause';
import { getStageResults, recordStageResult, resetStageResults, useStageResults } from '../stage-progress';
import { useStageSession } from '../stage-session';
import { getSessionStartStage } from '../stage-start';
import {
  getNextStage,
  getStageNumber,
  isStageUnlocked,
  type StarCount,
} from '../stages';
import { playSkyShooterFeedback } from './feedback';
import { MAX_HEARTS, MIN_POWER, SPECIAL_MAX } from './physics';
import { consumeRetry, getRetriesLeft, refillRetries, useRetriesLeft } from './retries';
import { calculateScoreStars } from '../score-stars';
import { getBaseScore } from './scoring';
import { DEV_UNLOCK_ALL_STAGES, findSkyShooterStage, SKY_SHOOTER_GAME_ID, SKY_SHOOTER_STAGES } from './stages';
import { stepSkyShooter } from './step';
import { createSkyShooterWorld, type SkyShooterEvent, type SkyShooterPhase } from './world';

// 화면(React)에 보여 줄 상태. 매 프레임 바뀌는 값(위치 등)은 캔버스가 직접 그리고, 여기에는 사건으로 바뀌는 것만 둔다.
type RoundState = {
  stageId: string;
  // 몇 번째 판인지 (새 판마다 1씩 늘어남)
  number: number;
  phase: SkyShooterPhase;
  hearts: number;
  score: number;
  // 필살기 게이지가 가득 찼는지 (버튼을 밝게 켠다)
  specialReady: boolean;
  // 실패했을 때: 이번에 쓴 다시하기를 포함해 남아 있던 횟수 (패널에 "n번 남음"으로 보여 줌)
  retriesShown: number;
  // 다시하기를 다 쓴 뒤 또 실패해서 기록이 지워졌으면 true
  gameOver: boolean;
  // 보스 경고가 뜬 횟수 (0이면 아직 안 뜸, 늘어날 때마다 경고 글자를 새로 띄운다)
  warningCount: number;
  // 보스 공략 안내가 뜬 횟수 (늘어날 때마다 안내 띠를 새로 띄운다)
  hintCount: number;
  // 클리어했을 때의 점수, 맞은 횟수, 별
  result: { score: number; hits: number; stars: StarCount } | null;
};

function createRoundState(stageId: string, number: number, hearts = MAX_HEARTS, specialReady = false): RoundState {
  return {
    stageId,
    number,
    phase: 'ready',
    hearts,
    score: 0,
    specialReady,
    retriesShown: 0,
    gameOver: false,
    warningCount: 0,
    hintCount: 0,
    result: null,
  };
}

// 비행기 슈팅 진행 상태: 스테이지 차례대로 열기, 게임 반복, 사건(보스 경고·점수·맞음·하트 회복·필살기·클리어·실패) 처리,
// 일시정지, 다시하기 횟수와 게임 오버
export function useSkyShooter() {
  const bestResults = useStageResults(SKY_SHOOTER_GAME_ID);
  const retriesLeft = useRetriesLeft();
  const session = useStageSession();
  // 처음 열면 아직 못 깬 첫 스테이지부터
  const [round, setRound] = useState<RoundState>(() =>
    createRoundState(getSessionStartStage(SKY_SHOOTER_STAGES, getStageResults(SKY_SHOOTER_GAME_ID), session).id, 0)
  );
  const stage = findSkyShooterStage(round.stageId);
  const baseScore = useMemo(() => getBaseScore(stage), [stage]);
  const world = useSharedValue(createSkyShooterWorld(stage));
  const input = useSharedValue(createTouchInput());
  const { paused, pause, resume } = usePause();

  // 일시정지는 비행 중에만 의미가 있다 (준비·결과 화면에서는 움직임 효과를 계속 보여 준다)
  const effectivePaused = paused && round.phase === 'running';

  const handleEvents = (events: SkyShooterEvent[]) => {
    for (const event of events) {
      playSkyShooterFeedback(event);
      switch (event.type) {
        case 'start':
          // 준비 중에 앱이 백그라운드로 갔다 와서 멈춤 표시가 남아 있으면 풀고 시작한다
          resume();
          setRound((current) => ({ ...current, phase: 'running' }));
          break;
        case 'bossWarning':
          setRound((current) => ({ ...current, warningCount: current.warningCount + 1 }));
          break;
        case 'carrierHint':
          setRound((current) => ({ ...current, hintCount: current.hintCount + 1 }));
          break;
        case 'score':
          setRound((current) => ({ ...current, score: event.score }));
          break;
        case 'hit':
          setRound((current) => ({ ...current, hearts: event.hearts }));
          break;
        case 'heal':
          setRound((current) => ({ ...current, hearts: event.hearts }));
          break;
        case 'specialReady':
          setRound((current) => ({ ...current, specialReady: true }));
          break;
        case 'special':
          setRound((current) => ({ ...current, specialReady: false }));
          break;
        case 'fail': {
          // 실패하는 순간 다시하기를 1번 쓴다. 남은 게 없으면 게임 오버: 기록을 지우고 1단계부터
          const before = getRetriesLeft();
          const gameOver = !consumeRetry();
          if (gameOver) {
            resetStageResults(SKY_SHOOTER_GAME_ID);
            refillRetries();
          }
          setRound((current) => ({ ...current, phase: 'failed', hearts: 0, retriesShown: before, gameOver }));
          break;
        }
        case 'clear': {
          const stars = calculateScoreStars(event.score, baseScore, stage.stars);
          recordStageResult(SKY_SHOOTER_GAME_ID, { stageId: stage.id, stars, score: event.score }, true);
          // 마지막 스테이지까지 깨면 한 판이 끝난 것: 다시하기를 다시 채운다
          if (!getNextStage(SKY_SHOOTER_STAGES, stage.id)) refillRetries();
          setRound((current) => ({
            ...current,
            phase: 'cleared',
            score: event.score,
            result: { score: event.score, hits: event.hits, stars },
          }));
          break;
        }
      }
    }
  };

  useGameLoop({ world, input, step: stepSkyShooter, running: !effectivePaused, onEvents: handleEvents });

  // 스테이지를 처음부터 새로 시작한다. 방금 스테이지를 깼으면 공격 단계·남은 하트·필살기 게이지를 이어 가고
  // (하트는 드롭으로만 채움), 그 밖(실패 뒤, 비행 중 다시 시작, 게임 오버)에는 1단계·하트 가득으로 (격추 뒤 다시 도전만 필살기 하나)
  const startStage = (stageId: string) => {
    const cleared = round.phase === 'cleared';
    const keptPower = cleared ? world.get().power : MIN_POWER;
    const keptHearts = cleared ? world.get().hearts : MAX_HEARTS;
    // 필살기 게이지: 깨고 이어 가면 모은 만큼 그대로, 격추된 뒤 다시 도전하면 가득,
    // 그 밖(비행 중 처음부터, 게임 오버 뒤 1단계부터)은 0부터
    const retrying = round.phase === 'failed' && !round.gameOver;
    const special = cleared ? world.get().special : retrying ? SPECIAL_MAX : 0;
    world.set(createSkyShooterWorld(findSkyShooterStage(stageId), keptPower, keptHearts, special));
    input.set(createTouchInput());
    setRound((current) => createRoundState(stageId, current.number + 1, keptHearts, special >= SPECIAL_MAX));
    resume();
  };

  const selectStage = (stageId: string) => {
    // 등급이 모자란 스테이지(무료 맛보기 밖)는 구독 안내를 띄운다
    if (!session.canPlayStage(SKY_SHOOTER_STAGES.findIndex((stage) => stage.id === stageId))) {
      session.showSubscribeGuide();
      return;
    }
    if (!DEV_UNLOCK_ALL_STAGES && !isStageUnlocked(SKY_SHOOTER_STAGES, bestResults, stageId)) return;
    startStage(stageId);
  };

  const nextStage = getNextStage(SKY_SHOOTER_STAGES, stage.id);

  // 일시정지에서 처음부터 다시: 비행 중 포기도 다시하기 1번을 쓴다 (맞기 직전에 다시 시작해 피하는 것을 막음).
  // 남은 다시하기가 없으면 버튼을 숨긴다.
  const restartFromPause =
    retriesLeft > 0
      ? () => {
          if (round.phase === 'running') consumeRetry();
          startStage(stage.id);
        }
      : null;

  return {
    stage,
    stageNumber: getStageNumber(SKY_SHOOTER_STAGES, stage.id) ?? 1,
    bestResults,
    world,
    input,
    roundNumber: round.number,
    phase: round.phase,
    hearts: round.hearts,
    score: round.score,
    specialReady: round.specialReady,
    retriesLeft,
    retriesShown: round.retriesShown,
    gameOver: round.gameOver,
    warningCount: round.warningCount,
    hintCount: round.hintCount,
    result: round.result,
    paused: effectivePaused,
    pause,
    resume,
    restart: () => startStage(stage.id),
    restartFromPause,
    // 게임 오버 뒤 1단계부터
    restartFromFirst: () => startStage(SKY_SHOOTER_STAGES[0].id),
    selectStage,
    // 방금 깬 스테이지의 다음 스테이지 (마지막이면 null)
    goToNextStage: round.phase === 'cleared' && nextStage ? () => selectStage(nextStage.id) : null,
  };
}
