import type { DrawContext } from '../action/drawing';
import type { RideKind } from './ride-specs';
import { drawPoseSprite, walkFrame } from './sprite-poses';
import type { JungleSpriteName, JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 탈 것 동물 그리기 (worklet, 2026-12-28 그림으로 바꿈). x = 발 가운데, y = 발바닥, 등 높이는 RIDE_SEAT

// 달리기·깡충깡충 한 칸에 가는 거리
const RUN_STRIDE = 15;

export type RideMotion = 'still' | 'moving' | 'air' | 'charge';

function rideSprite(kind: RideKind, motion: RideMotion, walkCycle: number): JungleSpriteName {
  'worklet';
  if (kind === 'boar') {
    if (motion === 'charge') return 'boar-charge';
    if (motion === 'air') return 'boar-jump';
    return motion === 'moving' ? `boar-run${walkFrame(walkCycle, RUN_STRIDE)}` : 'boar-idle';
  }
  if (motion === 'air') return 'kangaroo-jump';
  return motion === 'still' ? 'kangaroo-idle' : `kangaroo-hop${walkFrame(walkCycle, RUN_STRIDE)}`;
}

export function drawRide(
  ctx: DrawContext,
  sprites: JungleSprites,
  kind: RideKind,
  x: number,
  y: number,
  face: number,
  walkCycle: number,
  motion: RideMotion
): void {
  'worklet';
  drawPoseSprite(ctx, sprites, rideSprite(kind, motion, walkCycle), x, y, face);
}

// 타지 않은 친구들 (서 있음·달아남·떠남). 달아나는 동안은 깜빡인다
export function drawAnimals(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.animals.length; i++) {
    const animal = world.animals[i];
    if (animal.state !== 'standing' && animal.state !== 'fleeing' && animal.state !== 'leaving') continue;
    if (animal.state === 'fleeing' && Math.floor(world.time * 12) % 2 === 0) continue;
    const motion: RideMotion = !animal.onGround ? 'air' : animal.state === 'standing' ? 'still' : 'moving';
    drawRide(ctx, sprites, animal.kind, animal.x, animal.y, animal.facing, animal.walkCycle, motion);
  }
}
