import type { DrawContext } from '../action/drawing';
import type { HeroKind } from './heroes';
import { DOT, drawCell } from './dots';
import { drawPoseSprite, walkFrame } from './sprite-poses';
import type { HeroPoseName, JungleSprites } from './sprites';

// 두 주인공 그리기 (worklet, 2026-12-28 그림으로 바꿈). x = 발 가운데, y = 발바닥

// 물건을 들고 두 발로 걸을 때 한 칸에 가는 거리 (2026-12-28 사용자 요청으로 느리게)
export const CARRY_STRIDE: Record<HeroKind, number> = { bear: 19, squirrel: 23 };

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

// 물건을 들고 걷는 칸
export function heroCarryPose(kind: HeroKind, distance: number): HeroPoseName {
  'worklet';
  return `carry${walkFrame(distance, CARRY_STRIDE[kind])}`;
}

// 네 발로 달리기 (2026-12-31): 여덟 칸과 서 있는 칸 하나가 한 장에. 발바닥은 60줄, 몸 가운데는 center
const RUN_W = 108;
const RUN_H = 64;
const RUN_FEET = 60;
const RUN_FRAMES = 8;
const RUN_CENTER: Record<HeroKind, number> = { bear: 46, squirrel: 56 };
// 한 바퀴에 가는 거리 (짧으면 발이 바빠 보인다)
const RUN_CYCLE: Record<HeroKind, number> = { bear: 82, squirrel: 88 };

// distance = 달린 거리. null이면 네 발로 서 있다
export function drawHeroOnFours(
  ctx: DrawContext,
  sprites: JungleSprites,
  kind: HeroKind,
  distance: number | null,
  x: number,
  y: number,
  face: number
): void {
  'worklet';
  const frame = distance === null ? RUN_FRAMES : Math.floor((Math.abs(distance) / RUN_CYCLE[kind]) * RUN_FRAMES) % RUN_FRAMES;
  const center = face < 0 ? RUN_W - RUN_CENTER[kind] : RUN_CENTER[kind];
  drawCell(ctx, sprites[`${kind}-run`], frame * RUN_W, 0, RUN_W, RUN_H, x - center / DOT, y - RUN_FEET / DOT, { flip: face < 0 });
}
