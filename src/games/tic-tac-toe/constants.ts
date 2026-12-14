import type { MessageKey } from '@/i18n';

import type { Player } from './logic';

export type Mode = 'ai' | 'pvp';

export const MODE_LABEL_KEYS: Record<Mode, MessageKey> = {
  ai: 'ticTacToe.mode.ai',
  pvp: 'ticTacToe.mode.pvp',
};

// AI 대전에서 사람은 X(선공), AI는 O
export const HUMAN_PLAYER: Player = 'X';
export const AI_PLAYER: Player = 'O';
// AI가 바로 두면 어색해서 약간 기다렸다가 둔다
export const AI_DELAY_MS = 400;

export const PLAYER_COLORS: Record<Player, string> = {
  X: '#3c87f7',
  O: '#e5484d',
};

// 움직임 효과 시간
// 놓은 표시가 튀어나오는 시간
export const MARK_POP_MS = 220;
// 이긴 줄이 그어지는 시간 (끝난 결과 소리는 그 뒤에 낸다)
export const WIN_LINE_DRAW_MS = 320;
// 이긴 줄의 칸이 하나씩 튀어 오르는 간격
export const WIN_CELL_STEP_MS = 110;
