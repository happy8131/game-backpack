import type { SkImage } from '@shopify/react-native-skia';

// 로드 레이서 그림 (2026-12-21, 사용자가 만든 2D 플랫 카툰 그림): 운전사 동물 얼굴, 아이템, 장애물.
// 차 몸통·바퀴·부스트 불꽃은 코드로 그린다 (사용자 결정: 동물 얼굴만 그림으로).
// preview/road-racer/*.jpg → npm run sprites → assets/images/games/road-racer/. 그림이 없거나 불러오기 전에는 도형으로 그린다
export type RacerSpriteName =
  | 'driver-fox'
  | 'driver-rabbit'
  | 'driver-bear'
  | 'driver-cat'
  | 'driver-panda'
  | 'driver-frog'
  | 'item-can'
  | 'item-pad'
  | 'obstacle-cone'
  | 'obstacle-oil'
  | 'obstacle-truck'
  | 'obstacle-tumbleweed';

// require는 고정된 글자여야 해서(번들러가 미리 읽음) 경로를 하나씩 적는다
export const RACER_SPRITE_SOURCES: Record<RacerSpriteName, number> = {
  'driver-fox': require('@/assets/images/games/road-racer/driver-fox.png'),
  'driver-rabbit': require('@/assets/images/games/road-racer/driver-rabbit.png'),
  'driver-bear': require('@/assets/images/games/road-racer/driver-bear.png'),
  'driver-cat': require('@/assets/images/games/road-racer/driver-cat.png'),
  'driver-panda': require('@/assets/images/games/road-racer/driver-panda.png'),
  'driver-frog': require('@/assets/images/games/road-racer/driver-frog.png'),
  'item-can': require('@/assets/images/games/road-racer/item-can.png'),
  'item-pad': require('@/assets/images/games/road-racer/item-pad.png'),
  'obstacle-cone': require('@/assets/images/games/road-racer/obstacle-cone.png'),
  'obstacle-oil': require('@/assets/images/games/road-racer/obstacle-oil.png'),
  'obstacle-truck': require('@/assets/images/games/road-racer/obstacle-truck.png'),
  'obstacle-tumbleweed': require('@/assets/images/games/road-racer/obstacle-tumbleweed.png'),
};

export type RacerSprites = Record<RacerSpriteName, SkImage | null>;
