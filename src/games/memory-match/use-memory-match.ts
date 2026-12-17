import { useEffect, useState } from 'react';

import { vibrate, commonSounds } from '@/feedback';

import { getStageResults, recordStageResult, useStageResults } from '../stage-progress';
import { useStageSession } from '../stage-session';
import { getSessionStartStage } from '../stage-start';
import {
  calculateStars,
  getNextStage,
  getStageNumber,
  isStageUnlocked,
  type StarCount,
} from '../stages';
import { useCountdown } from '../use-countdown';
import { createDeck } from './deck';
import { playFlipFeedback } from './feedback';
import { createBoardState, flipCard, hideOpenCards, isCleared, type BoardState } from './logic';
import { getPairCount, MEMORY_MATCH_GAME_ID, MEMORY_MATCH_STAGES } from './stages';

// 짝이 아닌 두 장을 보여 주는 시간
const MISMATCH_SHOW_MS = 800;

function findStage(stageId: string) {
  return MEMORY_MATCH_STAGES.find((stage) => stage.id === stageId) ?? MEMORY_MATCH_STAGES[0];
}

// 한 판: 어떤 스테이지인지, 카드 상태, 몇 번째 판인지(새 판마다 1씩 늘어남)
type Round = { stageId: string; board: BoardState; number: number };

function createRound(stageId: string, number: number): Round {
  const board = createBoardState(createDeck(getPairCount(findStage(stageId).config)));
  return { stageId, board, number };
}

// 게임 진행 상태: 스테이지 차례대로 열기, 카드 뒤집기, 제한 시간, 클리어·시간 초과, 다시 하기
export function useMemoryMatch() {
  // 스테이지별 최고 기록 (기록이 있으면 클리어한 스테이지)
  const bestResults = useStageResults(MEMORY_MATCH_GAME_ID);
  const session = useStageSession();
  // 처음 열면 아직 못 깬 첫 스테이지부터
  const [round, setRound] = useState<Round>(() =>
    createRound(getSessionStartStage(MEMORY_MATCH_STAGES, getStageResults(MEMORY_MATCH_GAME_ID), session).id, 0)
  );
  const { board } = round;
  const stage = findStage(round.stageId);

  const cleared = isCleared(board);
  // 첫 카드를 뒤집을 때부터 시간이 줄어든다
  const started = board.attempts > 0 || board.openIndexes.length > 0;
  const remainingSeconds = useCountdown({
    seconds: stage.config.timeLimitSeconds,
    running: started && !cleared,
    resetKey: round.number,
  });
  const timedOut = remainingSeconds === 0 && !cleared;

  // 짝이 아닌 두 장이 열려 있으면 잠시 뒤 다시 덮는다
  const isShowingMismatch = board.openIndexes.length === 2;
  useEffect(() => {
    if (!isShowingMismatch) return;
    const timer = setTimeout(
      () => setRound((current) => ({ ...current, board: hideOpenCards(current.board) })),
      MISMATCH_SHOW_MS
    );
    return () => clearTimeout(timer);
  }, [isShowingMismatch]);

  // 시간 초과 순간에 실패 소리와 진동
  useEffect(() => {
    if (!timedOut) return;
    commonSounds.play('fail');
    vibrate('error');
  }, [timedOut]);

  const pressCard = (index: number) => {
    if (timedOut) return;
    const result = flipCard(board, index);
    if (!result) return;
    setRound((current) => ({ ...current, board: result.state }));
    playFlipFeedback(result.outcome);
    if (result.outcome === 'cleared') {
      const { attempts } = result.state;
      recordStageResult(MEMORY_MATCH_GAME_ID, {
        stageId: stage.id,
        stars: calculateStars(attempts, stage.stars),
        score: attempts,
      });
    }
  };

  const selectStage = (stageId: string) => {
    // 등급이 모자란 스테이지(무료 맛보기 밖)는 구독 안내를 띄운다
    if (!session.canPlayStage(MEMORY_MATCH_STAGES.findIndex((stage) => stage.id === stageId))) {
      session.showSubscribeGuide();
      return;
    }
    if (!isStageUnlocked(MEMORY_MATCH_STAGES, bestResults, stageId)) return;
    setRound((current) => createRound(stageId, current.number + 1));
  };

  const nextStage = getNextStage(MEMORY_MATCH_STAGES, stage.id);
  const stars: StarCount | null = cleared ? calculateStars(board.attempts, stage.stars) : null;

  return {
    stage,
    stageNumber: getStageNumber(MEMORY_MATCH_STAGES, stage.id) ?? 1,
    bestResults,
    board,
    roundNumber: round.number,
    remainingSeconds,
    cleared,
    timedOut,
    stars,
    // 짝 아님을 보여 주는 동안, 끝난 뒤에는 카드를 누를 수 없다
    locked: isShowingMismatch || cleared || timedOut,
    pressCard,
    restart: () => selectStage(stage.id),
    selectStage,
    // 방금 깬 스테이지의 다음 스테이지 (마지막이면 null)
    goToNextStage: cleared && nextStage ? () => selectStage(nextStage.id) : null,
  };
}
