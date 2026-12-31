import type { DrawContext } from '../action/drawing';
import { DOT, drawCell } from './dots';
import { drawClimb, drawSwingRope } from './draw-climbs';
import type { HeroKind } from './heroes';
import type { JungleSprites } from './sprites';
import { vineAngle } from './vines';
import type { JungleWorld } from './world';

// 줄·기둥을 안고 매달린 모습 (worklet, 2026-12-31). 안쪽 팔다리 → 줄 → 몸과 바깥쪽 팔다리 순서로 그려 줄이 두 팔 사이를 지나간다.
// 둘이면 앞 주인공은 왼쪽, 짝은 조금 아래 오른쪽에 함께 매달린다

// 그림 한 칸 64×76: [안쪽 1·2][바깥 1·2], 줄 자리 44, 손 높이 24·25
const CELL_W = 64;
const CELL_H = 76;
const ROPE_X = 44;
const GRIP: Record<HeroKind, number> = { bear: 24, squirrel: 25 };
// 짝이 매달린 거리, 두 동작을 바꾸는 거리
const PAIR_GAP = 34;
const STEP = 13;
// 발에서 잡은 자리까지
const GRIP_FROM_FEET = 18;

function drawHalf(
  ctx: DrawContext,
  sprites: JungleSprites,
  kind: HeroKind,
  cell: number,
  x: number,
  y: number,
  flip: boolean
): void {
  'worklet';
  const left = flip ? x - (CELL_W - ROPE_X) / DOT : x - ROPE_X / DOT;
  drawCell(ctx, sprites[`${kind}-cling`], cell * CELL_W, 0, CELL_W, CELL_H, left, y - GRIP[kind] / DOT, { flip });
}

export function drawClinging(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const player = world.player;
  const swinging = player.mode === 'vine';
  const vine = swinging ? world.vines[player.vine] : null;
  const climb = swinging ? null : world.climbs[player.climb];
  // 줄이 기운 만큼 함께 기운다. 손 자리를 축으로
  const x = player.x;
  const y = player.y - GRIP_FROM_FEET;
  const frame = Math.floor(player.climbCycle / STEP) % 2;
  const blink = world.invincible > 0 && Math.floor(world.time * 12) % 2 === 0;
  // 아래가 땅이나 줄 끝이면 짝은 위에 매달린다
  const low = climb ? player.y + PAIR_GAP > climb.bottom + 6 : false;
  const partnerY = y + (low ? -PAIR_GAP : PAIR_GAP);
  const partner = world.partner;
  ctx.canvas.save();
  if (vine) ctx.canvas.rotate((-vineAngle(vine, world.time) * 180) / Math.PI, x, y);
  if (partner) drawHalf(ctx, sprites, partner, 1 - frame, x, partnerY, true);
  if (!blink) drawHalf(ctx, sprites, world.hero, frame, x, y, false);
  ctx.canvas.restore();
  if (vine) drawSwingRope(ctx, sprites, vine, world.time);
  if (climb) drawClimb(ctx, sprites, climb);
  ctx.canvas.save();
  if (vine) ctx.canvas.rotate((-vineAngle(vine, world.time) * 180) / Math.PI, x, y);
  if (partner) drawHalf(ctx, sprites, partner, 3 - frame, x, partnerY, true);
  if (!blink) drawHalf(ctx, sprites, world.hero, 2 + frame, x, y, false);
  ctx.canvas.restore();
}
