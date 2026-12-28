import type { DrawContext } from '../action/drawing';
import type { HeroKind } from './heroes';
import { drawPoseSprite, walkFrame } from './sprite-poses';
import type { HeroPoseName, JungleSprites } from './sprites';

// 두 주인공 그리기 (worklet, 2026-12-28 그림으로 바꿈). x = 발 가운데, y = 발바닥

// 걷기 한 칸에 가는 거리. 12는 발이 너무 빨라 보여 늘림 (2026-12-28 사용자 요청, 둘 다 1초에 약 8칸)
const WALK_STRIDE: Record<HeroKind, number> = { bear: 19, squirrel: 23 };
// 두 발이 스칠 때 몸이 부드럽게 올라가는 높이
const WALK_BOB = 1.5;

export function drawHero(
  ctx: DrawContext,
  sprites: JungleSprites,
  kind: HeroKind,
  pose: HeroPoseName,
  x: number,
  y: number,
  face: number,
  spin = 0
): void {
  'worklet';
  drawPoseSprite(ctx, sprites, `${kind}-${pose}`, x, y, face, spin);
}

// 걷는 거리에 맞는 걷기·들고 걷기 칸
export function heroWalkPose(kind: HeroKind, distance: number, carrying: boolean): HeroPoseName {
  'worklet';
  const frame = walkFrame(distance, WALK_STRIDE[kind]);
  return carrying ? `carry${frame}` : `walk${frame}`;
}

// 걸을 때 몸이 위로 올라간 만큼 (0~WALK_BOB). 발을 벌린 1·3칸에서 가장 낮고, 두 발이 스치는 2·4칸에서 가장 높다
export function heroWalkBob(kind: HeroKind, distance: number): number {
  'worklet';
  const step = Math.abs(distance) / WALK_STRIDE[kind];
  return (0.5 - 0.5 * Math.cos(Math.PI * (step - 0.5))) * WALK_BOB;
}
