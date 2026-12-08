// 구독 등급: 무료 / 베이직 / 프리미엄
export type Tier = 'free' | 'basic' | 'premium';

export const TIER_LABELS: Record<Tier, string> = {
  free: '무료',
  basic: '베이직',
  premium: '프리미엄',
};

// 런처에 보여줄 게임 기본 정보
export type GameInfo = {
  id: string;
  title: string;
  description: string;
  // 카드에 표시할 아이콘 (이미지가 준비되기 전까지 이모지 사용)
  emoji: string;
  // 이 게임을 열 수 있는 최소 구독 등급
  minTier: Tier;
};
