import { GAME_CATALOG } from '@/games/catalog';
import type { GameInfo, Tier } from '@/games/types';

// 런처 카드 하나에 필요한 데이터
export type LauncherGame = GameInfo & {
  locked: boolean;
  // 열 수 있는 최소 등급
  requiredTier: Tier;
};

// 임시 목업 잠금 정보: 4번 작업(구독 등급 기반 계산)에서 실제 로직으로 바꾼다.
const MOCK_LOCK_STATE: Record<string, { locked: boolean; requiredTier: Tier }> = {
  'tic-tac-toe': { locked: false, requiredTier: 'free' },
  puzzle: { locked: false, requiredTier: 'free' },
  card: { locked: true, requiredTier: 'basic' },
  runner: { locked: true, requiredTier: 'basic' },
  rpg: { locked: true, requiredTier: 'premium' },
};

export const MOCK_LAUNCHER_GAMES: LauncherGame[] = GAME_CATALOG.map((game) => ({
  ...game,
  ...(MOCK_LOCK_STATE[game.id] ?? { locked: true, requiredTier: 'premium' }),
}));
