import { useEffect, useState } from 'react';

import { chooseAiMove } from './ai';
import { AI_DELAY_MS, AI_PLAYER, WIN_LINE_DRAW_MS, type Mode } from './constants';
import { playPlaceFeedback, playResultFeedback } from './feedback';
import { createEmptyBoard, getGameStatus, playMove, type Board } from './logic';

// 끝난 결과 소리는 마지막 수가 놓이고(무승부) 이긴 줄이 그어진 뒤에 낸다
const RESULT_FEEDBACK_DELAY_MS = WIN_LINE_DRAW_MS;

// 게임 진행 상태: 보드, 대전 방식, AI 차례 처리, 놓기·결과 효과음과 진동, 다시 하기
export function useTicTacToe() {
  const [mode, setMode] = useState<Mode>('ai');
  const [board, setBoard] = useState<Board>(createEmptyBoard);

  const status = getGameStatus(board);
  const isAiTurn = mode === 'ai' && status.kind === 'playing' && status.next === AI_PLAYER;

  // 보드에 수를 놓고 놓기 소리를 낸다. 둘 수 없는 칸이면 아무것도 하지 않는다.
  const place = (index: number) => {
    if (status.kind !== 'playing') return;
    const next = playMove(board, index);
    if (next === board) return;
    setBoard(next);
    playPlaceFeedback(status.next, mode);
  };

  // AI 차례가 되면 잠시 뒤 AI가 수를 둔다 (기다리는 동안 다시 하기 등으로 보드가 바뀌면 타이머가 취소된다)
  useEffect(() => {
    if (!isAiTurn) return;
    const timer = setTimeout(() => {
      const move = chooseAiMove(board, AI_PLAYER);
      if (move === null) return;
      setBoard(playMove(board, move));
      playPlaceFeedback(AI_PLAYER, mode);
    }, AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isAiTurn, board, mode]);

  // 게임이 끝나는 순간 결과 소리와 진동
  const finished = status.kind !== 'playing';
  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(() => playResultFeedback(getGameStatus(board), mode), RESULT_FEEDBACK_DELAY_MS);
    return () => clearTimeout(timer);
  }, [finished, board, mode]);

  const pressCell = (index: number) => {
    if (isAiTurn) return;
    place(index);
  };

  const restart = () => setBoard(createEmptyBoard());

  const changeMode = (nextMode: Mode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    restart();
  };

  return { mode, board, status, isAiTurn, pressCell, restart, changeMode };
}
