import type { HeroKind } from './heroes';
import type { RideKind } from './ride-specs';
import { JUNGLE_SPRITE_SOURCES } from './sprites';
import type { CarryKind } from './world';

// 조작부 버튼 그림 (2027-01-01 사용자 요청): 점프·구르기는 지금 앞에 있는 주인공이 뛰는·구르는 그림, 던지기는 들고 있는 물건 그림,
// 동물을 타면 그 동물 그림 (이모티콘은 쓰지 않는다).
// 던지기 그림은 게임 속 도트를 4배로 키운 것 (화면에서 흐려지지 않게)
export const JUMP_ICONS: Record<HeroKind, number> = {
  bear: JUNGLE_SPRITE_SOURCES['bear-jump'],
  squirrel: JUNGLE_SPRITE_SOURCES['squirrel-jump'],
};

export const ROLL_ICONS: Record<HeroKind, number> = {
  bear: JUNGLE_SPRITE_SOURCES['bear-roll'],
  squirrel: JUNGLE_SPRITE_SOURCES['squirrel-roll'],
};

export const RIDE_ICONS: Record<RideKind, number> = {
  boar: JUNGLE_SPRITE_SOURCES['boar-charge'],
  kangaroo: JUNGLE_SPRITE_SOURCES['kangaroo-idle'],
  peacock: JUNGLE_SPRITE_SOURCES['peacock-idle'],
};

export const THROW_ICONS: Record<CarryKind, number> = {
  iron: require('@/assets/images/games/jungle/items/buttons/throw-iron.png'),
  wood: require('@/assets/images/games/jungle/items/buttons/throw-wood.png'),
  partner: require('@/assets/images/games/jungle/items/buttons/throw-box.png'),
};
