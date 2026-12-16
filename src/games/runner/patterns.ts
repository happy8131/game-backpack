import type { ObstacleKind } from './physics';

// 코스 짜기 규칙: 장애물마다 피하는 데 드는 시간, 붙어서 나오는 조합 패턴

// 만나는 순간(몸 가운데 = 장애물 가운데) 앞뒤로 피하는 동작에 드는 시간(초).
// 한 번 점프는 약 0.63초 떠 있으므로 앞뒤 0.32초, 2단 점프는 약 1초라 0.5초, 숙이기는 0.3초.
// 높게 나는 새는 뛰지 않고 지나가기만 하면 되므로 짧다
export const ACTION_HALF_SECONDS: Record<ObstacleKind, number> = {
  crate: 0.32,
  wide: 0.32,
  barrel: 0.32,
  spikes: 0.32,
  pit: 0.32,
  tall: 0.5,
  longSpikes: 0.5,
  bigPit: 0.5,
  birdLow: 0.3,
  bar: 0.3,
  birdHigh: 0.14,
  // 스프링: 튀어 오른 길(약 0.9초)의 절반. 물고기는 구름 구간에만 나온다
  spring: 0.46,
  fish: 0.5,
  boulder: 0.32,
};

// 붙어서 나오는 조합 (그 코스에 나오는 장애물로만 만들 수 있는 것만 쓴다)
export const COMBOS: readonly (readonly ObstacleKind[])[] = [
  ['crate', 'crate'],
  ['crate', 'crate', 'crate'],
  ['crate', 'wide'],
  ['wide', 'crate'],
  ['crate', 'tall'],
  ['tall', 'crate'],
  ['crate', 'birdHigh'],
  ['birdHigh', 'crate'],
  ['birdLow', 'crate'],
  ['crate', 'birdLow'],
  ['bar', 'crate'],
  ['crate', 'bar'],
  ['bar', 'birdLow'],
  ['birdHigh', 'bar'],
  ['pit', 'crate'],
  ['crate', 'pit', 'crate'],
  ['bigPit', 'bar'],
  ['barrel', 'crate'],
  ['barrel', 'bar'],
  ['wide', 'barrel'],
  ['spikes', 'pit'],
  ['pit', 'spikes'],
  ['longSpikes', 'crate'],
  ['spikes', 'birdLow'],
  // 새 떼: 낮게·높게 번갈아 날아와 숙이기와 서 있기를 섞어야 한다
  ['birdLow', 'birdHigh', 'birdLow'],
  ['birdHigh', 'birdLow', 'birdHigh', 'birdLow'],
  ['birdLow', 'birdLow', 'birdHigh'],
  // 스프링 뒤 바로 장애물
  ['spring', 'crate'],
  ['spring', 'bar'],
];
