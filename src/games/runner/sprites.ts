import type { SkImage } from '@shopify/react-native-skia';

// 러너 그림 (2026-12-19, 사용자가 만든 2D 플랫 카툰 그림. 주인공은 홈 썸네일 러너 아이 기준).
// preview/runner/*.jpg → npm run sprites → assets/images/games/runner/ (runner-run-sheet는 runner-run1·2로 잘림).
// 주인공 그림은 오른쪽을 본다. 그림이 없거나 불러오기 전에는 도형으로 그린다.
// 아이템·상자·깃발·자전거 그림은 러너 개편 2(18-5b)에서 쓴다
export type RunnerSpriteName =
  | 'runner-idle'
  | 'runner-run1'
  | 'runner-run2'
  | 'runner-jump'
  | 'runner-throw'
  | 'runner-down'
  | 'runner-bike'
  | 'item-acorn'
  | 'item-bike'
  | 'item-shoes'
  | 'gift-box'
  | 'flag';

// require는 고정된 글자여야 해서(번들러가 미리 읽음) 경로를 하나씩 적는다
export const RUNNER_SPRITE_SOURCES: Record<RunnerSpriteName, number> = {
  'runner-idle': require('@/assets/images/games/runner/runner-idle.png'),
  'runner-run1': require('@/assets/images/games/runner/runner-run1.png'),
  'runner-run2': require('@/assets/images/games/runner/runner-run2.png'),
  'runner-jump': require('@/assets/images/games/runner/runner-jump.png'),
  'runner-throw': require('@/assets/images/games/runner/runner-throw.png'),
  'runner-down': require('@/assets/images/games/runner/runner-down.png'),
  'runner-bike': require('@/assets/images/games/runner/runner-bike.png'),
  'item-acorn': require('@/assets/images/games/runner/item-acorn.png'),
  'item-bike': require('@/assets/images/games/runner/item-bike.png'),
  'item-shoes': require('@/assets/images/games/runner/item-shoes.png'),
  'gift-box': require('@/assets/images/games/runner/gift-box.png'),
  flag: require('@/assets/images/games/runner/flag.png'),
};

export type RunnerSprites = Record<RunnerSpriteName, SkImage | null>;
