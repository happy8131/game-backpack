import type { MessageKey } from '@/i18n';

// 구독 등급: 무료 / 구독 (2026-12-21: 프리미엄 없음, 구독 하나 월 2,900원. 코드 이름은 basic 그대로)
export type Tier = 'free' | 'basic';

// 등급 이름의 번역 키
export const TIER_LABEL_KEYS: Record<Tier, MessageKey> = {
  free: 'tier.free',
  basic: 'tier.basic',
};

// 런처에 보여줄 게임 기본 정보
// 게임 장르 (홈 화면 카드에 표시)
// 2026-12-21: 액션 하나로 묶던 것을 게임마다 나눔 (퍼즐이 아닌 장르는 큰 추천 카드 후보)
export type GameGenre = 'puzzle' | 'platformer' | 'shooter' | 'arcadeShooter' | 'racing' | 'sports' | 'rpg';

// 장르마다 카드에 보여 줄 이름의 번역 키
export const GENRE_LABEL_KEYS: Record<GameGenre, MessageKey> = {
  puzzle: 'genre.puzzle',
  platformer: 'genre.platformer',
  shooter: 'genre.shooter',
  arcadeShooter: 'genre.arcadeShooter',
  racing: 'genre.racing',
  sports: 'genre.sports',
  rpg: 'genre.rpg',
};

export type GameInfo = {
  id: string;
  // 게임 이름, 설명의 번역 키 (실제 문구는 src/i18n/locales)
  titleKey: MessageKey;
  descriptionKey: MessageKey;
  // 카드에 표시할 아이콘 (썸네일 그림이 없을 때 카드에 크게 그림)
  emoji: string;
  // 장르: 큰 추천 카드는 퍼즐이 아닌 게임에서 고르고, 카드에 장르 이름을 보여 준다
  genre: GameGenre;
  // 카드 바탕색 (썸네일 그림이 없을 때, 그림 테두리 빛)
  color: string;
  // 카드 썸네일 그림 (앱 안 그림, require 값. 가로 16:9). 없으면 바탕색 + 아이콘
  thumbnail?: number;
  // 로딩 화면 그림 (2026-12-23 홈 카드와 다른 그림). 없으면 thumbnail
  loadingImage?: number;
  // 이 게임을 열 수 있는 최소 구독 등급
  minTier: Tier;
  // 등급이 모자라도 앞에서부터 이만큼의 스테이지는 맛보기로 할 수 있다 (러너 5, 비행기 슈팅 4)
  trialStages?: number;
  // true면 아직 공개하지 않은 게임: 런처에 보이지 않고 주소로 들어와도 열리지 않는다
  hidden?: boolean;
};
