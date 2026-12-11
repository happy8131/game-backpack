import type { ReactElement } from 'react';

import { TicTacToeGame } from './tic-tac-toe';

// 게임 id → 게임 화면을 그리는 함수. 아직 만들지 않은 게임은 여기에 없다.
const GAME_RENDERERS: Record<string, () => ReactElement> = {
  'tic-tac-toe': () => <TicTacToeGame />,
};

// 게임 화면을 그린다. 등록되지 않은 게임이면 null.
export function renderGame(id: string): ReactElement | null {
  return GAME_RENDERERS[id]?.() ?? null;
}

// 화면이 준비된 게임인지 (배경음 등 게임 중에만 켜는 기능에 쓴다)
export function hasGameRenderer(id: string): boolean {
  return id in GAME_RENDERERS;
}
