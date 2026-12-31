import type { DrawContext } from '../action/drawing';
import { DOT, drawCell, drawFrame, drawStanding } from './dots';
import { BARREL_RADIUS } from './carry-specs';
import type { JungleSprites } from './sprites';
import type { CarryKind, JungleCoconut } from './world';

// 쇠통·나무통 (worklet, 2027-01-01): 바닥에서는 서 있고, 들거나 던지면 옆으로 눕는다. 무늬만 구르고 빛은 왼쪽 위 그대로

const ROLL_FRAMES = 16;
// 그림 가운데에서 둥근 뚜껑 가운데까지 (점)
const LID_X = 7.5;
const LID_Y = 2.5;

export function drawBarrel(ctx: DrawContext, sprites: JungleSprites, barrel: JungleCoconut): void {
  'worklet';
  const wood = barrel.kind === 'wood';
  ctx.paint.setAntiAlias(false);
  if (barrel.state === 'idle') {
    drawStanding(ctx, sprites[wood ? 'barrel-wood' : 'barrel-iron'], barrel.x, barrel.y + BARREL_RADIUS + 1);
  } else {
    const turn = Math.round((barrel.spin / (Math.PI * 2)) * ROLL_FRAMES) % ROLL_FRAMES;
    drawFrame(ctx, sprites[wood ? 'barrel-wood-roll' : 'barrel-iron-roll'], (turn + ROLL_FRAMES) % ROLL_FRAMES, ROLL_FRAMES, barrel.x + LID_X / DOT, barrel.y - LID_Y / DOT);
  }
  ctx.paint.setAntiAlias(true);
}

// 날다람쥐가 통을 안은 모습: 몸·통·앞쪽 팔이 한 그림. 서 있는 칸 하나와 걷는 네 칸
const HUG_W = 100;
const HUG_H = 72;
const HUG_FEET_X = 36;
const HUG_FEET_Y = 66;

export function drawBarrelHug(ctx: DrawContext, sprites: JungleSprites, kind: CarryKind, frame: number, x: number, y: number, face: number): void {
  'worklet';
  const center = face < 0 ? HUG_W - HUG_FEET_X : HUG_FEET_X;
  ctx.paint.setAntiAlias(false);
  drawCell(ctx, sprites[kind === 'wood' ? 'squirrel-hug-wood' : 'squirrel-hug-iron'], frame * HUG_W, 0, HUG_W, HUG_H, x - center / DOT, y - HUG_FEET_Y / DOT, { flip: face < 0 });
  ctx.paint.setAntiAlias(true);
}
