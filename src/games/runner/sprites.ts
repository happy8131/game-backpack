import type { SkImage } from '@shopify/react-native-skia';

// 러너 그림 (2026-12-19~20, 사용자가 만든 2D 플랫 카툰 그림. 주인공은 홈 썸네일 러너 아이 기준).
// preview/runner/*.jpg → npm run sprites → assets/images/games/runner/ (-sheet 그림은 칸마다 1·2·3·4로 잘림).
// 주인공·적·하마 그림은 오른쪽, 보스 3마리는 왼쪽을 본다 (그릴 때 방향을 맞춤).
// 배경(bg-*)과 무늬(tile-*)는 JPG. 땅·풀·발판은 분홍 배경에서 따냄(풀이 초록이라). 그림이 없거나 불러오기 전에는 도형으로 그린다.
export type RunnerSpriteName =
  | 'runner-idle'
  | 'runner-walk1'
  | 'runner-walk2'
  | 'runner-walk3'
  | 'runner-walk4'
  | 'runner-dash1'
  | 'runner-dash2'
  | 'runner-dash3'
  | 'runner-dash4'
  | 'runner-jump'
  | 'runner-throw'
  | 'runner-down'
  | 'runner-bike'
  | 'runner-bike-throw'
  | 'item-acorn'
  | 'item-bike'
  | 'item-shoes'
  | 'gift-box'
  | 'flag'
  | 'enemy-hedgehog'
  | 'enemy-bee'
  | 'enemy-frog'
  | 'enemy-beetle'
  | 'enemy-bat'
  | 'enemy-gust'
  | 'boss-mole'
  | 'boss-raccoon'
  | 'boss-bear'
  | 'shot-clod'
  | 'shot-cone'
  | 'shot-honey'
  | 'shot-log'
  | 'shot-stone'
  | 'rock-falling'
  | 'hippo'
  | 'treat-candy'
  | 'treat-cherry'
  | 'treat-berry'
  | 'obstacle-crate'
  | 'obstacle-boulder'
  | 'obstacle-bird'
  | 'obstacle-spring'
  | 'obstacle-barrel'
  | 'obstacle-spikes'
  | 'enemy-fish'
  | 'edge-grass'
  | 'platform-cloud'
  | 'platform-cloud-crumble'
  | 'platform-island'
  | 'tile-dirt'
  | 'tile-water'
  | 'bg-forest-day'
  | 'bg-forest-sunset'
  | 'bg-forest-night';

// require는 고정된 글자여야 해서(번들러가 미리 읽음) 경로를 하나씩 적는다
export const RUNNER_SPRITE_SOURCES: Record<RunnerSpriteName, number> = {
  'runner-idle': require('@/assets/images/games/runner/runner-idle.png'),
  'runner-walk1': require('@/assets/images/games/runner/runner-walk1.png'),
  'runner-walk2': require('@/assets/images/games/runner/runner-walk2.png'),
  'runner-walk3': require('@/assets/images/games/runner/runner-walk3.png'),
  'runner-walk4': require('@/assets/images/games/runner/runner-walk4.png'),
  'runner-dash1': require('@/assets/images/games/runner/runner-dash1.png'),
  'runner-dash2': require('@/assets/images/games/runner/runner-dash2.png'),
  'runner-dash3': require('@/assets/images/games/runner/runner-dash3.png'),
  'runner-dash4': require('@/assets/images/games/runner/runner-dash4.png'),
  'runner-jump': require('@/assets/images/games/runner/runner-jump.png'),
  'runner-throw': require('@/assets/images/games/runner/runner-throw.png'),
  'runner-down': require('@/assets/images/games/runner/runner-down.png'),
  'runner-bike': require('@/assets/images/games/runner/runner-bike.png'),
  'runner-bike-throw': require('@/assets/images/games/runner/runner-bike-throw.png'),
  'item-acorn': require('@/assets/images/games/runner/item-acorn.png'),
  'item-bike': require('@/assets/images/games/runner/item-bike.png'),
  'item-shoes': require('@/assets/images/games/runner/item-shoes.png'),
  'gift-box': require('@/assets/images/games/runner/gift-box.png'),
  flag: require('@/assets/images/games/runner/flag.png'),
  'enemy-hedgehog': require('@/assets/images/games/runner/enemy-hedgehog.png'),
  'enemy-bee': require('@/assets/images/games/runner/enemy-bee.png'),
  'enemy-frog': require('@/assets/images/games/runner/enemy-frog.png'),
  'enemy-beetle': require('@/assets/images/games/runner/enemy-beetle.png'),
  'enemy-bat': require('@/assets/images/games/runner/enemy-bat.png'),
  'enemy-gust': require('@/assets/images/games/runner/enemy-gust.png'),
  'boss-mole': require('@/assets/images/games/runner/boss-mole.png'),
  'boss-raccoon': require('@/assets/images/games/runner/boss-raccoon.png'),
  'boss-bear': require('@/assets/images/games/runner/boss-bear.png'),
  'shot-clod': require('@/assets/images/games/runner/shot-clod.png'),
  'shot-cone': require('@/assets/images/games/runner/shot-cone.png'),
  'shot-honey': require('@/assets/images/games/runner/shot-honey.png'),
  'shot-log': require('@/assets/images/games/runner/shot-log.png'),
  'shot-stone': require('@/assets/images/games/runner/shot-stone.png'),
  'rock-falling': require('@/assets/images/games/runner/rock-falling.png'),
  hippo: require('@/assets/images/games/runner/hippo.png'),
  'treat-candy': require('@/assets/images/games/runner/treat-candy.png'),
  'treat-cherry': require('@/assets/images/games/runner/treat-cherry.png'),
  'treat-berry': require('@/assets/images/games/runner/treat-berry.png'),
  'obstacle-crate': require('@/assets/images/games/runner/obstacle-crate.png'),
  'obstacle-boulder': require('@/assets/images/games/runner/obstacle-boulder.png'),
  'obstacle-bird': require('@/assets/images/games/runner/obstacle-bird.png'),
  'obstacle-spring': require('@/assets/images/games/runner/obstacle-spring.png'),
  'obstacle-barrel': require('@/assets/images/games/runner/obstacle-barrel.png'),
  'obstacle-spikes': require('@/assets/images/games/runner/obstacle-spikes.png'),
  'enemy-fish': require('@/assets/images/games/runner/enemy-fish.png'),
  'edge-grass': require('@/assets/images/games/runner/edge-grass.png'),
  'platform-cloud': require('@/assets/images/games/runner/platform-cloud.png'),
  'platform-cloud-crumble': require('@/assets/images/games/runner/platform-cloud-crumble.png'),
  'platform-island': require('@/assets/images/games/runner/platform-island.png'),
  'tile-dirt': require('@/assets/images/games/runner/tile-dirt.jpg'),
  'tile-water': require('@/assets/images/games/runner/tile-water.jpg'),
  'bg-forest-day': require('@/assets/images/games/runner/bg-forest-day.jpg'),
  'bg-forest-sunset': require('@/assets/images/games/runner/bg-forest-sunset.jpg'),
  'bg-forest-night': require('@/assets/images/games/runner/bg-forest-night.jpg'),
};

export type RunnerSprites = Record<RunnerSpriteName, SkImage | null>;
