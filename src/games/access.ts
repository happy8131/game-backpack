import type { GameInfo, Tier } from './types';

// 등급 순서: 높은 등급은 낮은 등급의 게임을 모두 포함한다
const TIER_RANK: Record<Tier, number> = {
  free: 0,
  basic: 1,
  premium: 2,
};

// 사용자 등급으로 이 게임을 할 수 있는지 판단한다.
// 런처 표시와 게임 화면 진입 모두 이 함수로 판단해서, 화면에서만 막지 않도록 한다.
export function canPlayGame(userTier: Tier, game: Pick<GameInfo, 'minTier'>): boolean {
  return TIER_RANK[userTier] >= TIER_RANK[game.minTier];
}
