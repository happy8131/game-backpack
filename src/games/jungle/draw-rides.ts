import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { ANIMAL_HEIGHT, type RideKind } from './ride-specs';
import type { JungleWorld } from './world';

// 탈 것 동물 (코드 그림, 19-3d에서 그림으로 바꿈). x = 발 가운데, y = 발바닥, 등 높이는 RIDE_SEAT

function drawBoar(ctx: DrawContext, x: number, y: number, face: number, step: number): void {
  'worklet';
  const top = y - ANIMAL_HEIGHT;
  // 다리 넷
  fillBox(ctx, { x: x - 12 + step, y: y - 7, width: 5, height: 7 }, '#4a2f1d', 2);
  fillBox(ctx, { x: x - 5 - step, y: y - 7, width: 5, height: 7 }, '#4a2f1d', 2);
  fillBox(ctx, { x: x + 3 + step, y: y - 7, width: 5, height: 7 }, '#4a2f1d', 2);
  fillBox(ctx, { x: x + 9 - step, y: y - 7, width: 5, height: 7 }, '#4a2f1d', 2);
  // 몸통과 등 갈기
  fillBox(ctx, { x: x - 16, y: top + 4, width: 32, height: 15 }, '#6e4a30', 8);
  fillBox(ctx, { x: x - 12, y: top + 2, width: 18, height: 5 }, '#3d2616', 3);
  // 머리, 코, 엄니
  fillCircle(ctx, { x: x + face * 15, y: top + 12, radius: 7 }, '#6e4a30');
  fillBox(ctx, { x: x + face * 20 - 3, y: top + 11, width: 6, height: 6 }, '#d79a86', 3);
  fillPolygon(
    ctx,
    [
      [x + face * 17, top + 16],
      [x + face * 23, top + 9],
      [x + face * 19, top + 17],
    ],
    '#fff6e0'
  );
  fillCircle(ctx, { x: x + face * 14, y: top + 8, radius: 1.5 }, '#1a1a1a');
}

function drawKangaroo(ctx: DrawContext, x: number, y: number, face: number, step: number): void {
  'worklet';
  const top = y - ANIMAL_HEIGHT;
  // 큰 뒷발, 꼬리
  fillBox(ctx, { x: x - 6, y: y - 5, width: 16, height: 5 }, '#9c6a3c', 2.5);
  fillBox(ctx, { x: x - face * 16 - 7, y: y - 10, width: 14, height: 5 }, '#b47d47', 2.5);
  // 몸통
  fillBox(ctx, { x: x - 12, y: top + 2, width: 24, height: 18 }, '#c48a52', 9);
  fillBox(ctx, { x: x - 6, y: top + 8, width: 12, height: 10 }, '#f0d2a8', 5);
  // 머리와 긴 귀 (앞쪽에서 살짝 올라옴)
  fillCircle(ctx, { x: x + face * 13, y: top + 2 - step * 0.3, radius: 6 }, '#c48a52');
  fillBox(ctx, { x: x + face * 11 - 2, y: top - 10, width: 4, height: 10 }, '#9c6a3c', 2);
  fillCircle(ctx, { x: x + face * 15, y: top + 1, radius: 1.4 }, '#1a1a1a');
}

export function drawRide(ctx: DrawContext, kind: RideKind, x: number, y: number, face: number, walkCycle: number, moving: boolean): void {
  'worklet';
  const step = moving ? Math.sin(walkCycle * 0.14) * 3 : 0;
  if (kind === 'boar') drawBoar(ctx, x, y, face, step);
  else drawKangaroo(ctx, x, y, face, step);
}

// 타지 않은 친구들 (서 있음·달아남·떠남). 달아나는 동안은 깜빡인다
export function drawAnimals(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.animals.length; i++) {
    const animal = world.animals[i];
    if (animal.state !== 'standing' && animal.state !== 'fleeing' && animal.state !== 'leaving') continue;
    if (animal.state === 'fleeing' && Math.floor(world.time * 12) % 2 === 0) continue;
    drawRide(ctx, animal.kind, animal.x, animal.y, animal.facing, animal.walkCycle, animal.state !== 'standing');
  }
}
