import type { DrawContext } from '../action/drawing';
import type { RideKind } from './ride-specs';
import { drawPoseSprite, walkFrame } from './sprite-poses';
import type { JungleSpriteName, JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 탈 것 동물 그리기 (worklet, 2026-12-28 그림으로 바꿈). x = 발 가운데, y = 발바닥. 탄 모습은 draw-riding.ts

// 달리기·깡충깡충 한 칸에 가는 거리
export const HOP_STRIDE = 15;
// 멧돼지: 몸을 뻗었다 모으며 뛴다 (2026-12-31 종종걸음에서 되돌림)
export const GALLOP_STRIDE = 18;

// 공작새: 두 다리로 달린다
export const BIRD_STRIDE = 17;

export type RideMotion = 'still' | 'moving' | 'air' | 'charge';

function rideSprite(kind: RideKind, motion: RideMotion, walkCycle: number): JungleSpriteName {
  'worklet';
  if (kind === 'boar') {
    if (motion === 'charge') return 'boar-charge';
    if (motion === 'air') return 'boar-jump';
    return motion === 'moving' ? `boar-run${walkFrame(walkCycle, GALLOP_STRIDE)}` : 'boar-idle';
  }
  if (kind === 'peacock') {
    if (motion === 'air') return 'peacock-flap2';
    return motion === 'still' ? 'peacock-idle' : `peacock-run${walkFrame(walkCycle, BIRD_STRIDE)}`;
  }
  if (motion === 'air') return 'kangaroo-jump';
  return motion === 'still' ? 'kangaroo-idle' : `kangaroo-hop${walkFrame(walkCycle, HOP_STRIDE)}`;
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
