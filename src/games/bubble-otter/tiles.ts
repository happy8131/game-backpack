import { COLUMNS, ROWS, TILE } from './physics';
import type { LevelMap } from './levels';

// 칸 지도 읽기 (worklet). 지도 밖은 빈칸으로 본다.

export function isBlock(map: LevelMap, column: number, row: number): boolean {
  'worklet';
  if (row < 0 || row >= ROWS || column < 0 || column >= COLUMNS) return false;
  return map[row][column] === '#';
}

// 세계 x 좌표 → 칸 번호
export function columnAt(x: number): number {
  'worklet';
  return Math.floor(x / TILE);
}

// 올라설 수 있는 발판인지 (천장 줄은 안 됨)
export function isFloorTile(map: LevelMap, column: number, row: number): boolean {
  'worklet';
  return row > 0 && isBlock(map, column, row);
}

// 몸 가로 범위(left~right)가 걸치는 칸 중에 발판이 있는 줄인지
export function floorUnder(map: LevelMap, left: number, right: number, row: number): boolean {
  'worklet';
  const first = columnAt(left + 1);
  const last = columnAt(right - 1);
  for (let column = first; column <= last; column += 1) {
    if (isFloorTile(map, column, row)) return true;
  }
  return false;
}

// 몸 가로 범위가 천장 블록 아래에 있는지
export function ceilingOver(map: LevelMap, left: number, right: number): boolean {
  'worklet';
  const first = columnAt(left + 1);
  const last = columnAt(right - 1);
  for (let column = first; column <= last; column += 1) {
    if (isBlock(map, column, 0)) return true;
  }
  return false;
}

// 발판에 선 해달이 쏜 방울이 지나가는 높이 중 y에 가장 가까운 것 (worklet).
// 복어·돌진 물고기는 이 높이를 헤엄쳐야 방울로 가둘 수 있다. shotLane은 발에서 방울까지 높이
export function nearestShotLane(map: LevelMap, y: number, shotLane: number): number {
  'worklet';
  let best = (ROWS - 1) * TILE - shotLane;
  for (let row = 1; row < ROWS; row += 1) {
    let hasFloor = false;
    for (let column = 1; column < COLUMNS - 1; column += 1) {
      if (isBlock(map, column, row)) {
        hasFloor = true;
        break;
      }
    }
    if (!hasFloor) continue;
    const lane = row * TILE - shotLane;
    if (Math.abs(lane - y) < Math.abs(best - y)) best = lane;
  }
  return best;
}
