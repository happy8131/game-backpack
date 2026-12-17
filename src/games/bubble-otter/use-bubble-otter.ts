import { useMemo, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { createTouchInput } from '../action/touch-input';
import { useGameLoop } from '../action/use-game-loop';
import { usePause } from '../action/use-pause';
import { calculateScoreStars } from '../score-stars';
import { getStageResults, recordStageResult, useStageResults } from '../stage-progress';
import { useStageSession } from '../stage-session';
import { getSessionStartStage } from '../stage-start';
import { getNextStage, getStageNumber, isStageUnlocked, type StarCount } from '../stages';
import { playBubbleOtterFeedback } from './feedback';
import { MAX_HEARTS } from './physics';
import { getBaseScore } from './scoring';
import { BUBBLE_OTTER_GAME_ID, BUBBLE_OTTER_STAGES, DEV_UNLOCK_ALL_STAGES, findBubbleOtterStage } from './stages';
import { stepBubbleOtter } from './step';
import { createBubbleWorld, type BubbleEvent, type BubblePhase } from './world';

// 화면(React)에 보여 줄 상태. 매 프레임 바뀌는 값(위치 등)은 캔버스가 직접 그리고, 여기에는 사건으로 바뀌는 것만 둔다
type RoundState = {
  stageId: string;
  number: number;
  phase: BubblePhase;
  hearts: number;
  score: number;
  result: { score: number; hits: number; stars: StarCount } | null;
  // 물살 경고 띠를 보여 줄지 (보일 때마다 번호가 바뀌어 띠가 새로 시작)
  hurryCount: number;
  // 남은 물대포 수 (0이면 방울)
  cannonShots: number;
};

function createRoundState(stageId: string, number: number): RoundState {
  return { stageId, number, phase: 'playing', hearts: MAX_HEARTS, score: 0, result: null, hurryCount: 0, cannonShots: 0 };
}

// 버블 해달 진행 상태: 스테이지 차례대로 열기, 게임 반복, 사건(점수·맞음·클리어·실패) 처리, 일시정지, 다시 하기.
export function useBubbleOtter() {
  const bestResults = useStageResults(BUBBLE_OTTER_GAME_ID);
  const session = useStageSession();
  // 처음 열면 아직 못 깬 첫 스테이지부터
  const [round, setRound] = useState<RoundState>(() =>
    createRoundState(getSessionStartStage(BUBBLE_OTTER_STAGES, getStageResults(BUBBLE_OTTER_GAME_ID), session).id, 0)
  );
  const stage = findBubbleOtterStage(round.stageId);
  const baseScore = useMemo(
    () => getBaseScore(stage.config.enemies.map((spawn) => spawn.kind), stage.config.boss?.hp ?? 0),
    [stage]
  );
  const world = useSharedValue(createBubbleWorld(stage.config));
  const input = useSharedValue(createTouchInput());
  const { paused, pause, resume } = usePause();
  const effectivePaused = paused && (round.phase === 'playing' || round.phase === 'clearing');

  const handleEvents = (events: BubbleEvent[]) => {
    for (const event of events) {
      playBubbleOtterFeedback(event);
      switch (event.type) {
        case 'hurry':
          setRound((current) => ({ ...current, hurryCount: current.hurryCount + 1 }));
          break;
        case 'score':
          setRound((current) => ({ ...current, score: event.score }));
          break;
        case 'hit':
        case 'heal':
          setRound((current) => ({ ...current, hearts: event.hearts }));
          break;
        case 'cannon':
        case 'jet':
          setRound((current) => ({ ...current, cannonShots: event.shots }));
          break;
        case 'fail':
          setRound((current) => ({ ...current, phase: 'failed', hearts: 0 }));
          break;
        case 'clear': {
          const stars = calculateScoreStars(event.score, baseScore, stage.stars);
          recordStageResult(BUBBLE_OTTER_GAME_ID, { stageId: stage.id, stars, score: event.score }, true);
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

  useGameLoop({ world, input, step: stepBubbleOtter, running: !effectivePaused, onEvents: handleEvents });

  // 스테이지를 처음부터 새로 시작한다
  const startStage = (stageId: string) => {
    world.set(createBubbleWorld(findBubbleOtterStage(stageId).config));
    input.set(createTouchInput());
    setRound((current) => createRoundState(stageId, current.number + 1));
    resume();
  };

  const selectStage = (stageId: string) => {
    // 등급이 모자란 스테이지(무료 맛보기 밖)는 구독 안내를 띄운다
    if (!session.canPlayStage(BUBBLE_OTTER_STAGES.findIndex((item) => item.id === stageId))) {
      session.showSubscribeGuide();
      return;
    }
    if (!DEV_UNLOCK_ALL_STAGES && !isStageUnlocked(BUBBLE_OTTER_STAGES, bestResults, stageId)) return;
    startStage(stageId);
  };

  const nextStage = getNextStage(BUBBLE_OTTER_STAGES, stage.id);

  return {
    stage,
    stageNumber: getStageNumber(BUBBLE_OTTER_STAGES, stage.id) ?? 1,
    bestResults,
    world,
    input,
    roundNumber: round.number,
    phase: round.phase,
    hearts: round.hearts,
    score: round.score,
    result: round.result,
    hurryCount: round.hurryCount,
    cannonShots: round.cannonShots,
    paused: effectivePaused,
    pause,
    resume,
    restart: () => startStage(stage.id),
    selectStage,
    // 방금 깬 스테이지의 다음 스테이지 (마지막이면 null)
    goToNextStage: round.phase === 'cleared' && nextStage ? () => selectStage(nextStage.id) : null,
  };
}
