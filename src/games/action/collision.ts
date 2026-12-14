// 충돌 판정 (액션 게임 공통). 게임 반복이 UI 스레드에서 돌기 때문에 모두 worklet 함수다.
// 좌표는 게임 세계 단위(viewport.ts 참고)이고, y는 아래로 갈수록 커진다.

// 왼쪽 위 꼭짓점(x, y)과 너비·높이로 나타낸 사각형
export type Box = { x: number; y: number; width: number; height: number };

// 가운데(x, y)와 반지름으로 나타낸 원
export type Circle = { x: number; y: number; radius: number };

// 두 사각형이 겹치는지 (변이 딱 맞닿기만 하면 겹치지 않은 것으로 본다)
export function boxesOverlap(a: Box, b: Box): boolean {
  'worklet';
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

// 두 원이 겹치는지
export function circlesOverlap(a: Circle, b: Circle): boolean {
  'worklet';
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const reach = a.radius + b.radius;
  return dx * dx + dy * dy < reach * reach;
}

// 원과 사각형이 겹치는지: 사각형 안에서 원 중심과 가장 가까운 점까지의 거리로 판단
export function circleBoxOverlap(circle: Circle, box: Box): boolean {
  'worklet';
  const nearestX = Math.max(box.x, Math.min(circle.x, box.x + box.width));
  const nearestY = Math.max(box.y, Math.min(circle.y, box.y + box.height));
  const dx = circle.x - nearestX;
  const dy = circle.y - nearestY;
  return dx * dx + dy * dy < circle.radius * circle.radius;
}

// 사각형을 안쪽으로 줄인다. 그림보다 판정을 조금 작게 해서 "안 닿았는데 맞았다"는 느낌을 줄인다.
export function shrinkBox(box: Box, inset: number): Box {
  'worklet';
  return {
    x: box.x + inset,
    y: box.y + inset,
    width: Math.max(0, box.width - inset * 2),
    height: Math.max(0, box.height - inset * 2),
  };
}

// 값이 범위를 넘지 않게 자른다 (기체가 화면 밖으로 나가지 않게 할 때 등)
export function clamp(value: number, min: number, max: number): number {
  'worklet';
  return Math.max(min, Math.min(max, value));
}
