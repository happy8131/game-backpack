import type { GameInfo, Tier } from './types';

// 등급 순서: 높은 등급은 낮은 등급의 게임을 모두 포함한다
const TIER_RANK: Record<Tier, number> = {
  free: 0,
  basic: 1,
  premium: 2,
};

// 사용자 등급으로 이 게임 전체를 할 수 있는지 판단한다.
// 런처 표시와 게임 화면 진입 모두 이 파일의 함수로 판단해서, 화면에서만 막지 않도록 한다.
export function canPlayGame(userTier: Tier, game: Pick<GameInfo, 'minTier'>): boolean {
  return TIER_RANK[userTier] >= TIER_RANK[game.minTier];
}

// 게임에 들어갈 수 있는지: 전체를 할 수 있거나, 맛보기 스테이지가 있으면 들어갈 수 있다
export function canEnterGame(userTier: Tier, game: Pick<GameInfo, 'minTier' | 'trialStages'>): boolean {
  return canPlayGame(userTier, game) || (game.trialStages ?? 0) > 0;
}

// 맛보기로만 들어가는 게임인지 (등급은 모자라지만 맛보기 스테이지가 있음)
export function isTrialOnly(userTier: Tier, game: Pick<GameInfo, 'minTier' | 'trialStages'>): boolean {
  return !canPlayGame(userTier, game) && (game.trialStages ?? 0) > 0;
}

// 스테이지 하나를 등급으로 할 수 있는지 (stageIndex: 0부터). 앞 스테이지를 깼는지는 따로 본다(stages.ts isStageUnlocked).
// 스테이지 목록 표시, 스테이지 화면 진입, 게임 안 "다음 스테이지" 모두 이 함수로 판단한다
export function canPlayStage(
  userTier: Tier,
  game: Pick<GameInfo, 'minTier' | 'trialStages'>,
  stageIndex: number
): boolean {
  return canPlayGame(userTier, game) || (stageIndex >= 0 && stageIndex < (game.trialStages ?? 0));
}
