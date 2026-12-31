import type { DrawContext } from '../action/drawing';
import { DOT, drawCell } from './dots';
import { JUNGLE_WORLD_SIZE } from './physics';
import type { JungleSprites } from './sprites';
import { vineAngle } from './vines';
import type { JungleClimb, JungleVine, JungleWorld } from './world';

// 매달리는 것 그리기 (worklet, 2026-12-31): 기둥, 큰 나무, 저절로 가는 줄, 흔들리는 줄

const TILE = 256;
// 무늬가 딱 이어지는 줄 길이
const ROPE_TILE = 252;
// 큰 나무 그림에서 손잡이 자리, 기둥 그림 가운데
const TREE_GRIP = 98;
const POST_CENTER = 22;

export function drawClimb(ctx: DrawContext, sprites: JungleSprites, climb: JungleClimb): void {
  'worklet';
  if (climb.kind === 'rope') {
    // 화면 위 끝에서 내려온다
    for (let y = climb.bottom - ROPE_TILE / DOT; y > climb.top - 500; y -= ROPE_TILE / DOT) {
      drawCell(ctx, sprites.rope, 0, 0, 5, ROPE_TILE, climb.x - 2.5 / DOT, y);
    }
    return;
  }
  const tree = climb.kind === 'tree';
  const width = tree ? 128 : 44;
  const left = climb.x - (tree ? TREE_GRIP : POST_CENTER) / DOT;
  const bottom = climb.bottom + 8;
  if (tree) {
    const canopy = sprites.canopy;
    if (canopy) drawCell(ctx, canopy, 0, 0, canopy.width(), canopy.height(), climb.x - 40 - canopy.width() / 2 / DOT, climb.top - 175 / DOT);
  }
  const top = tree ? climb.top - 40 : climb.top;
  for (let y = top; y < bottom; y += TILE / DOT) {
    drawCell(ctx, sprites[tree ? 'big-tree' : 'post'], 0, 0, width, Math.min(TILE, (bottom - y) * DOT), left, y);
  }
}

export function drawSwingRope(ctx: DrawContext, sprites: JungleSprites, vine: JungleVine, time: number): void {
  'worklet';
  ctx.canvas.save();
  ctx.canvas.rotate((-vineAngle(vine, time) * 180) / Math.PI, vine.x, vine.y);
  drawCell(ctx, sprites.rope, 0, 0, 5, Math.min(ROPE_TILE, (vine.length + 8) * DOT), vine.x - 2.5 / DOT, vine.y);
  ctx.canvas.restore();
}

export function drawClimbs(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const left = world.cameraX - 150;
  const right = world.cameraX + JUNGLE_WORLD_SIZE.width + 150;
  for (let i = 0; i < world.climbs.length; i++) {
    const climb = world.climbs[i];
    if (climb.x > left && climb.x < right) drawClimb(ctx, sprites, climb);
  }
  for (let i = 0; i < world.vines.length; i++) {
    const vine = world.vines[i];
    if (vine.x < left || vine.x > right) continue;
    // 매달린 나뭇가지 마디
    drawCell(ctx, sprites.plank, 0, 8, 24, 10, vine.x - 12 / DOT, vine.y - 6 / DOT);
    drawSwingRope(ctx, sprites, vine, world.time);
  }
}
