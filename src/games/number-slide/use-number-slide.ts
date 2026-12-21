import { useState } from 'react';

import { getStageResults, recordStageResult, useStageResults } from '../stage-progress';
import { useStageSession } from '../stage-session';
import { getSessionStartStage } from '../stage-start';
import { calculateStars, getNextStage, getStageNumber, isStageUnlocked, type StarCount } from '../stages';
import { getSlideOutcome, playSlideFeedback } from './feedback';
import { countPlaced, createBoardState, isSolved, pressTile, type BoardState } from './logic';
import { createStageTiles, NUMBER_SLIDE_GAME_ID, NUMBER_SLIDE_STAGES } from './stages';

function findStage(stageId: string) {
  return NUMBER_SLIDE_STAGES.find((stage) => stage.id === stageId) ?? NUMBER_SLIDE_STAGES[0];
}

// 한 판: 어떤 스테이지인지, 조각 상태, 몇 번째 판인지(새 판·처음부터마다 1씩 늘어남)
type Round = { stageId: string; board: BoardState; number: number };

function createRound(stageId: string, number: number): Round {
  const stage = findStage(stageId);
  return { stageId, board: createBoardState(stage.config.size, createStageTiles(stage)), number };
}

// 숫자 밀기 진행 상태: 스테이지 차례대로 열기, 조각 밀기, 클리어, 처음부터 / 다시 하기
export function useNumberSlide() {
  const bestResults = useStageResults(NUMBER_SLIDE_GAME_ID);
  const session = useStageSession();
  // 처음 열면 아직 못 깬 첫 스테이지부터
  const [round, setRound] = useState<Round>(() =>
    createRound(getSessionStartStage(NUMBER_SLIDE_STAGES, getStageResults(NUMBER_SLIDE_GAME_ID), session).id, 0)
  );
  const { board } = round;
  const stage = findStage(round.stageId);
  const cleared = isSolved(board.tiles);

  const press = (index: number) => {
    if (cleared) return;
    const next = pressTile(board, index);
    if (!next) return;
    setRound((current) => ({ ...current, board: next }));
    const solved = isSolved(next.tiles);
    playSlideFeedback(getSlideOutcome(countPlaced(board.tiles), countPlaced(next.tiles), solved));
    if (solved) {
      recordStageResult(NUMBER_SLIDE_GAME_ID, {
        stageId: stage.id,
        stars: calculateStars(next.moves, stage.stars),
        score: next.moves,
      });
    }
  };

  const selectStage = (stageId: string) => {
    // 등급이 모자란 스테이지는 구독 안내 (숫자 밀기는 무료라 모두 열림)
    if (!session.canPlayStage(NUMBER_SLIDE_STAGES.findIndex((item) => item.id === stageId))) {
      session.showSubscribeGuide();
      return;
    }
    if (!isStageUnlocked(NUMBER_SLIDE_STAGES, bestResults, stageId)) return;
    setRound((current) => createRound(stageId, current.number + 1));
  };

  const nextStage = getNextStage(NUMBER_SLIDE_STAGES, stage.id);
  const stars: StarCount | null = cleared ? calculateStars(board.moves, stage.stars) : null;

  return {
    stage,
    stageNumber: getStageNumber(NUMBER_SLIDE_STAGES, stage.id) ?? 1,
    bestResults,
    board,
    roundNumber: round.number,
    // 별 3개 목표 횟수
    target: stage.stars.threeStars,
    cleared,
    stars,
    press,
    restart: () => selectStage(stage.id),
    selectStage,
    goToNextStage: cleared && nextStage ? () => selectStage(nextStage.id) : null,
  };
}
