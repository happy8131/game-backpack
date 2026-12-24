import type { EnemyKind } from './enemy-specs';

// 손으로 짠 코스 자료 (levels/*.ts). x는 코스 왼쪽 끝부터, y는 위에서 아래로 (GROUND_Y = 보통 땅 높이)
export type GroundPiece = { x: number; width: number; top: number };
// 발판: 아래에서 뛰어 올라 통과하고 위에 설 수 있다
export type PlatformPiece = { x: number; y: number; width: number };
// 적: 걷는 적은 minX~maxX 사이를 오간다 (없으면 놓인 땅 조각 끝까지). 말벌은 axis 방향으로 흔들린다
export type EnemyPlacement = {
  kind: EnemyKind;
  x: number;
  // 땅 적: 발 높이 (없으면 그 자리 땅 높이). 말벌: 가운데 높이
  y?: number;
  minX?: number;
  maxX?: number;
  axis?: 'vertical' | 'horizontal';
};

export type JungleLevel = {
  length: number;
  ground: readonly GroundPiece[];
  platforms: readonly PlatformPiece[];
  enemies: readonly EnemyPlacement[];
  // 놓여 있는 코코넛 (x만, 땅 위에 놓인다. y가 있으면 그 발판 위)
  coconuts: readonly { x: number; y?: number }[];
  fruits: readonly { x: number; y: number }[];
  // 깃발(중간 지점)과 결승 x
  checkpoints: readonly number[];
  finish: number;
  start: number;
};

// 같은 높이로 x부터 일정 간격으로 과일 줄을 만든다 (코스 자료를 짧게 쓰려고)
export function fruitRow(x: number, y: number, count: number, gap = 22): { x: number; y: number }[] {
  return Array.from({ length: count }, (_, index) => ({ x: x + index * gap, y }));
}

// 점프 포물선 모양 과일 줄
export function fruitArc(x: number, y: number, count: number, width: number, height: number): { x: number; y: number }[] {
  return Array.from({ length: count }, (_, index) => {
    const t = count === 1 ? 0.5 : index / (count - 1);
    return { x: x + t * width, y: y - 4 * height * t * (1 - t) };
  });
}
