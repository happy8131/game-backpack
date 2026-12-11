import { useEffect, useState } from 'react';

import { chooseAiMove } from './ai';
import { AI_DELAY_MS, AI_PLAYER, type Mode } from './constants';
import { createEmptyBoard, getGameStatus, getNextPlayer, playMove, type Board } from './logic';

// 게임 진행 상태: 보드, 대전 방식, AI 차례 처리, 다시 하기
export function useTicTacToe() {
  const [mode, setMode] = useState<Mode>('ai');
  const [board, setBoard] = useState<Board>(createEmptyBoard);

  const status = getGameStatus(board);
  const isAiTurn = mode === 'ai' && status.kind === 'playing' && status.next === AI_PLAYER;

  // AI 차례가 되면 잠시 뒤 AI가 수를 둔다
  useEffect(() => {
    if (!isAiTurn) return;
    const timer = setTimeout(() => {
      setBoard((current) => {
        // 기다리는 동안 다시 하기 등으로 상황이 바뀌었으면 두지 않는다
        if (getGameStatus(current).kind !== 'playing' || getNextPlayer(current) !== AI_PLAYER) {
          return current;
        }
        const move = chooseAiMove(current, AI_PLAYER);
        return move === null ? current : playMove(current, move);
      });
    }, AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isAiTurn, board]);

  const pressCell = (index: number) => {
    if (isAiTurn) return;
    setBoard((current) => playMove(current, index));
  };

  const restart = () => setBoard(createEmptyBoard());

  const changeMode = (nextMode: Mode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    restart();
  };

  return { mode, board, status, isAiTurn, pressCell, restart, changeMode };
}
