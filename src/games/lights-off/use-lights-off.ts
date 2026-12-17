import { useState } from 'react';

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
import { getPressOutcome, playPressFeedback } from './feedback';
import { countLightsOn, createBoardState, isSolved, pressCell, type BoardState } from './logic';
import { createStagePuzzle, LIGHTS_OFF_GAME_ID, LIGHTS_OFF_STAGES } from './stages';

function findStage(stageId: string) {
  return LIGHTS_OFF_STAGES.find((stage) => stage.id === stageId) ?? LIGHTS_OFF_STAGES[0];
}

// 한 판: 어떤 스테이지인지, 불 상태, 몇 번째 판인지(새 판·처음부터마다 1씩 늘어남)
type Round = { stageId: string; board: BoardState; number: number };

function createRound(stageId: string, number: number): Round {
  const puzzle = createStagePuzzle(findStage(stageId));
  return { stageId, board: createBoardState(puzzle.size, puzzle.lights), number };
}

// 게임 진행 상태: 스테이지 차례대로 열기, 칸 누르기, 클리어, 처음부터 / 다시 하기
export function useLightsOff() {
  // 스테이지별 최고 기록 (기록이 있으면 클리어한 스테이지)
  const bestResults = useStageResults(LIGHTS_OFF_GAME_ID);
  const session = useStageSession();
  // 처음 열면 아직 못 깬 첫 스테이지부터
  const [round, setRound] = useState<Round>(() =>
    createRound(getSessionStartStage(LIGHTS_OFF_STAGES, getStageResults(LIGHTS_OFF_GAME_ID), session).id, 0)
  );
  const { board } = round;
  const stage = findStage(round.stageId);
  const cleared = isSolved(board.lights);
  const lightsOn = countLightsOn(board.lights);

  const press = (index: number) => {
    const next = pressCell(board, index);
    if (!next) return;
    setRound((current) => ({ ...current, board: next }));
    const outcome = getPressOutcome(lightsOn, countLightsOn(next.lights));
    playPressFeedback(outcome);
    if (outcome === 'cleared') {
      recordStageResult(LIGHTS_OFF_GAME_ID, {
        stageId: stage.id,
        stars: calculateStars(next.moves, stage.stars),
        score: next.moves,
      });
    }
  };

  const selectStage = (stageId: string) => {
    // 등급이 모자란 스테이지(무료 맛보기 밖)는 구독 안내를 띄운다
    if (!session.canPlayStage(LIGHTS_OFF_STAGES.findIndex((stage) => stage.id === stageId))) {
      session.showSubscribeGuide();
      return;
    }
    if (!isStageUnlocked(LIGHTS_OFF_STAGES, bestResults, stageId)) return;
    setRound((current) => createRound(stageId, current.number + 1));
  };

  const nextStage = getNextStage(LIGHTS_OFF_STAGES, stage.id);
  const stars: StarCount | null = cleared ? calculateStars(board.moves, stage.stars) : null;

  return {
    stage,
    stageNumber: getStageNumber(LIGHTS_OFF_STAGES, stage.id) ?? 1,
    bestResults,
    board,
    roundNumber: round.number,
    // 모두 끄는 최소 횟수 (거꾸로 누른 칸 수와 같다)
    minMoves: stage.config.presses,
    lightsOn,
    cleared,
    stars,
    press,
    // 같은 문제를 처음 배치로 되돌린다 (판 중간의 "처음부터", 클리어 후 "다시 하기")
    restart: () => selectStage(stage.id),
    selectStage,
    // 방금 깬 스테이지의 다음 스테이지 (마지막이면 null)
    goToNextStage: cleared && nextStage ? () => selectStage(nextStage.id) : null,
  };
}
