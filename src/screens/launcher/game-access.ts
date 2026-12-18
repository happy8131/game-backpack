import { canEnterGame, isTrialOnly } from '@/games/access';
import { TIER_LABEL_KEYS, type GameInfo, type Tier } from '@/games/types';
import type { MessageKey, TranslateParams } from '@/i18n';

// 카드 하나의 잠금 상태: 잠김(등급 모자람), 맛보기(앞 스테이지만 무료), 열림
export type CardAccess = 'locked' | 'trial' | 'open';

export function cardAccess(tier: Tier, game: GameInfo): CardAccess {
  if (!canEnterGame(tier, game)) return 'locked';
  return isTrialOnly(tier, game) ? 'trial' : 'open';
}

// 화면 읽기 프로그램에 읽어 줄 카드 이름
export function cardAccessibilityLabel(
  t: (key: MessageKey, params?: TranslateParams) => string,
  game: GameInfo,
  access: CardAccess
): string {
  const title = t(game.titleKey);
  if (access === 'locked') {
    return t('gameCard.lockedLabel', { title, tier: t(TIER_LABEL_KEYS[game.minTier]) });
  }
  if (access === 'trial') return t('gameCard.trialLabel', { title, count: game.trialStages ?? 0 });
  return title;
}
