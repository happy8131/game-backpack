import type { MapPoint } from './worlds';

// 지도 길 위 자리 계산 (worklet): position은 길 꺾임점 번호를 실수로 (1.5 = 1번과 2번 사이 가운데)

export function pointOnPath(path: readonly MapPoint[], position: number): { x: number; y: number } {
  'worklet';
  const last = path.length - 1;
  const clamped = Math.max(0, Math.min(last, position));
  const index = Math.min(last - 1, Math.floor(clamped));
  const t = clamped - index;
  const from = path[index];
  const to = path[Math.min(last, index + 1)];
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}

// 스테이지 자리(0~4) 또는 출구가 길에서 몇 번째 꺾임점인지
export function pathIndexOfNode(path: readonly MapPoint[], node: number | 'exit'): number {
  const index = path.findIndex((point) => point.node === node);
  return index < 0 ? 0 : index;
}
