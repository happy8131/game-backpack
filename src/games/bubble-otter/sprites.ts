import type { SkImage } from '@shopify/react-native-skia';

import type { BossKind } from './boss';
import type { EnemyKind } from './enemies';
import type { BubbleTheme } from './themes';

// 버블 해달 그림 (2026-12-18, 사용자가 만든 2D 플랫 카툰 그림).
// preview/bubble-otter/*.jpg → npm run sprites → assets/images/games/bubble-otter/ (캐릭터는 배경을 따낸 PNG, 배경·블록은 JPG).
// 캐릭터 그림은 모두 오른쪽을 본다: 왼쪽을 볼 때는 뒤집어 그린다. 그림이 없거나 불러오기 전에는 도형으로 그린다
export type TreatSprite = 'treat-shell' | 'treat-peach' | 'treat-strawberry' | 'treat-watermelon' | 'treat-fish';

export type BubbleSpriteName =
  | 'otter'
  | 'otter-shoot'
  | 'enemy-crab-walk1'
  | 'enemy-crab-walk2'
  | 'boss-hermit-walk1'
  | 'boss-hermit-walk2'
  | `enemy-${EnemyKind}`
  | `boss-${BossKind}`
  | 'bubble'
  | 'bubble-captive'
  | TreatSprite
  | 'item-cannon'
  | 'item-heart'
  | 'jet'
  | `bg-${BubbleTheme}`
  | `tile-${BubbleTheme}`
  | `tile-${BubbleTheme}-top`;

// require는 고정된 글자여야 해서(번들러가 미리 읽음) 경로를 하나씩 적는다
export const BUBBLE_SPRITE_SOURCES: Record<BubbleSpriteName, number> = {
  otter: require('@/assets/images/games/bubble-otter/otter.png'),
  // 해달 동작 그림 (2026-12-19): 쏘기(빈손, 입 벌림). 평소·걸음·공중은 방울을 든 처음 그림(otter)
  'otter-shoot': require('@/assets/images/games/bubble-otter/otter-shoot.png'),
  // 꽃게·소라게 걷기 두 장
  'enemy-crab-walk1': require('@/assets/images/games/bubble-otter/enemy-crab-walk1.png'),
  'enemy-crab-walk2': require('@/assets/images/games/bubble-otter/enemy-crab-walk2.png'),
  'boss-hermit-walk1': require('@/assets/images/games/bubble-otter/boss-hermit-walk1.png'),
  'boss-hermit-walk2': require('@/assets/images/games/bubble-otter/boss-hermit-walk2.png'),
  'enemy-crab': require('@/assets/images/games/bubble-otter/enemy-crab.png'),
  'enemy-jelly': require('@/assets/images/games/bubble-otter/enemy-jelly.png'),
  'enemy-puffer': require('@/assets/images/games/bubble-otter/enemy-puffer.png'),
  'enemy-dart': require('@/assets/images/games/bubble-otter/enemy-dart.png'),
  'enemy-gull': require('@/assets/images/games/bubble-otter/enemy-gull.png'),
  'boss-hermit': require('@/assets/images/games/bubble-otter/boss-hermit.png'),
  'boss-octopus': require('@/assets/images/games/bubble-otter/boss-octopus.png'),
  'boss-manta': require('@/assets/images/games/bubble-otter/boss-manta.png'),
  'boss-whale': require('@/assets/images/games/bubble-otter/boss-whale.png'),
  bubble: require('@/assets/images/games/bubble-otter/bubble.png'),
  'bubble-captive': require('@/assets/images/games/bubble-otter/bubble-captive.png'),
  'treat-shell': require('@/assets/images/games/bubble-otter/treat-shell.png'),
  'treat-peach': require('@/assets/images/games/bubble-otter/treat-peach.png'),
  'treat-strawberry': require('@/assets/images/games/bubble-otter/treat-strawberry.png'),
  'treat-watermelon': require('@/assets/images/games/bubble-otter/treat-watermelon.png'),
  'treat-fish': require('@/assets/images/games/bubble-otter/treat-fish.png'),
  'item-cannon': require('@/assets/images/games/bubble-otter/item-cannon.png'),
  'item-heart': require('@/assets/images/games/bubble-otter/item-heart.png'),
  jet: require('@/assets/images/games/bubble-otter/jet.png'),
  'bg-beach': require('@/assets/images/games/bubble-otter/bg-beach.jpg'),
  'bg-cave': require('@/assets/images/games/bubble-otter/bg-cave.jpg'),
  'bg-coral': require('@/assets/images/games/bubble-otter/bg-coral.jpg'),
  'bg-storm': require('@/assets/images/games/bubble-otter/bg-storm.jpg'),
  'tile-beach': require('@/assets/images/games/bubble-otter/tile-beach.jpg'),
  'tile-beach-top': require('@/assets/images/games/bubble-otter/tile-beach-top.jpg'),
  'tile-cave': require('@/assets/images/games/bubble-otter/tile-cave.jpg'),
  'tile-cave-top': require('@/assets/images/games/bubble-otter/tile-cave-top.jpg'),
  'tile-coral': require('@/assets/images/games/bubble-otter/tile-coral.jpg'),
  'tile-coral-top': require('@/assets/images/games/bubble-otter/tile-coral-top.jpg'),
  'tile-storm': require('@/assets/images/games/bubble-otter/tile-storm.jpg'),
  'tile-storm-top': require('@/assets/images/games/bubble-otter/tile-storm-top.jpg'),
};

export type BubbleSprites = Record<BubbleSpriteName, SkImage | null>;

// 잡은 적 → 간식 그림 (꽃게 → 조개, 해파리 → 복숭아, 복어 → 딸기, 돌진 물고기 → 수박, 갈매기 → 생선)
export const TREAT_SPRITES: Record<EnemyKind, TreatSprite> = {
  crab: 'treat-shell',
  jelly: 'treat-peach',
  puffer: 'treat-strawberry',
  dart: 'treat-watermelon',
  gull: 'treat-fish',
};
