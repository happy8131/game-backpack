import { COCONUT_RADIUS } from './physics';
import type { CarryKind } from './world';

// 들고 던지는 물건의 크기 (2027-01-01): 나무통이 기본, 쇠통은 ironBarrels 코스(2스테이지), 짝 상자

// 쇠통·나무통: 누운 통의 둥근 뚜껑 크기
export const BARREL_RADIUS = 12;

export function isBarrel(kind: CarryKind): boolean {
  'worklet';
  return kind !== 'partner';
}

export function carryRadius(kind: CarryKind): number {
  'worklet';
  return isBarrel(kind) ? BARREL_RADIUS : COCONUT_RADIUS;
}
