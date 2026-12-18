import type { SkImage } from '@shopify/react-native-skia';

import type { BossKind, EnemyKind } from './physics';

// 비행기 슈팅 그림 (2026-12-18 결정: 생성한 그림으로 내 비행기·적·중간 보스·보스를 그린다).
// 원본은 preview/sky-shooter/*.jpg, 배경을 따낸 PNG는 scripts/images/cut-sprites.js로 만든다 (npm run sprites).
// 그림을 불러오기 전(또는 못 불러오면)에는 예전 도형으로 그린다.

// 4~7스테이지는 1~3스테이지 보스가 강해져 다시 나오므로 그림만 따로 둔다 (2026-12-18 결정)
export type StageBossSprite = 'boss-stage4' | 'boss-stage5' | 'boss-stage6' | 'boss-stage7';

export type SpriteName = 'player' | EnemyKind | `boss-${BossKind}` | StageBossSprite;

export const SPRITE_SOURCES: Record<SpriteName, number> = {
  player: require('@/assets/images/games/sky-shooter/sky-player.png'),
  scout: require('@/assets/images/games/sky-shooter/sky-scout.png'),
  zigzag: require('@/assets/images/games/sky-shooter/sky-zigzag.png'),
  gunner: require('@/assets/images/games/sky-shooter/sky-gunner.png'),
  diver: require('@/assets/images/games/sky-shooter/sky-diver.png'),
  sniper: require('@/assets/images/games/sky-shooter/sky-sniper.png'),
  shield: require('@/assets/images/games/sky-shooter/sky-shield.png'),
  mine: require('@/assets/images/games/sky-shooter/sky-mine.png'),
  elite: require('@/assets/images/games/sky-shooter/sky-elite.png'),
  'boss-cannon': require('@/assets/images/games/sky-shooter/sky-boss-cannon.png'),
  'boss-spinner': require('@/assets/images/games/sky-shooter/sky-boss-spinner.png'),
  'boss-twin': require('@/assets/images/games/sky-shooter/sky-boss-twin.png'),
  'boss-fortress': require('@/assets/images/games/sky-shooter/sky-boss-fortress.png'),
  'boss-laser': require('@/assets/images/games/sky-shooter/sky-boss-laser.png'),
  'boss-carrier': require('@/assets/images/games/sky-shooter/sky-boss-carrier.png'),
  'boss-splitter': require('@/assets/images/games/sky-shooter/sky-boss-splitter.png'),
  'boss-citadel': require('@/assets/images/games/sky-shooter/sky-boss-citadel.png'),
  'boss-stage4': require('@/assets/images/games/sky-shooter/sky-boss-stage4.png'),
  'boss-stage5': require('@/assets/images/games/sky-shooter/sky-boss-stage5.png'),
  'boss-stage6': require('@/assets/images/games/sky-shooter/sky-boss-stage6.png'),
  'boss-stage7': require('@/assets/images/games/sky-shooter/sky-boss-stage7.png'),
};

// 불러온 그림 (아직 못 불러왔으면 null)
export type SkyShooterSprites = Record<SpriteName, SkImage | null>;
