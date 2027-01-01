import type { DrawContext } from '../action/drawing';
import { DOT, drawCell, drawStanding } from './dots';
import { openEdge } from './draw-stage-ground';
import { DRAW_BLEED, JUNGLE_WORLD_SIZE } from './physics';
import type { JungleSprites } from './sprites';
import { groundTopAt, pieceTop } from './terrain';
import type { JungleWorld } from './world';

// 불 꺼진 광산 (worklet, 2027-01-02 동굴 7): 널빤지·양철 벽, 턱 옆 나무 막이, 천장 등의 갓, 사슬에 매달린 GO/STOP 통.
// 빛은 draw-mine-light.ts가 이 위에 씌운다

const SIDE_SHOWN = 24;
const SIDE_FROM = 3;
const SIDE_LOOP = 172;
const SIDE_DROP = 14;
const CAP_W = 30;
const CAP_H = 7;
// 통 그림 한 칸 (GO, STOP), 사슬 그림
const BARREL_W = 48;
const BARREL_H = 58;
const CHAIN_W = 28;
const CHAIN_H = 192;
const CHAIN_LIFT = 22;
// 친 통이 출렁이는 시간
const SWING_SECONDS = 0.35;

export function mineVisible(world: JungleWorld, x: number, margin: number): boolean {
  'worklet';
  return x > world.cameraX - margin && x < world.cameraX + JUNGLE_WORLD_SIZE.width + margin;
}

// 친 통이 위아래로 출렁이는 거리
export function swingOf(time: number): number {
  'worklet';
  if (time >= SWING_SECONDS) return 0;
  return (-Math.max(0, Math.sin(time * 18)) * 4.5 * (SWING_SECONDS - time)) / SWING_SECONDS;
}

// 땅보다 먼저: 뒤에 세운 벽과 소품
export function drawMineBacks(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const mine = world.level.mine;
  if (!mine) return;
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < mine.backs.length; i++) {
    const back = mine.backs[i];
    if (!mineVisible(world, back.x, 80)) continue;
    drawStanding(ctx, sprites[`mine-${back.look}`], back.x, (groundTopAt(world.level.ground, back.x) ?? 215) + 1);
  }
  ctx.paint.setAntiAlias(true);
}

// 땅 다음에: 드러난 턱 옆을 막은 나무판과 위의 가로목
export function drawMineSides(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (!world.level.mine) return;
  ctx.paint.setAntiAlias(false);
  const ground = world.level.ground;
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (piece.wall !== undefined) continue;
    for (let side = -1; side <= 1; side += 2) {
      const right = side > 0;
      const x = right ? piece.x + piece.width : piece.x;
      if (!mineVisible(world, x, 30)) continue;
      const open = openEdge(world, piece, right ? 1 : -1);
      if (open === null) continue;
      const top = pieceTop(piece, x);
      const left = right ? x - SIDE_SHOWN / DOT : x;
      const bottom = open + 2;
      for (let y = top + SIDE_DROP / DOT; y < bottom; y += SIDE_LOOP / DOT) {
        drawCell(ctx, sprites['mine-side'], 0, SIDE_FROM, SIDE_SHOWN, Math.min(SIDE_LOOP, (bottom - y) * DOT), left, y, { flip: right });
      }
      drawCell(ctx, sprites['mine-cap'], 0, 0, CAP_W, CAP_H, left - (CAP_W - SIDE_SHOWN) / 2 / DOT, top + (SIDE_DROP - 3) / DOT, { flip: right });
    }
  }
  ctx.paint.setAntiAlias(true);
}

// 떠다니는 바위섬 (그림에서 서는 줄은 위에서 17번째)
const ISLE_W = 118;
const ISLE_H = 76;
const ISLE_TOP = 17;

export function drawMineIsles(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (!world.level.mine) return;
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < world.floats.length; i++) {
    const item = world.floats[i];
    if (item.kind !== 'isle' || !mineVisible(world, item.x, 50)) continue;
    drawCell(ctx, sprites['mine-isle'], 0, 0, ISLE_W, ISLE_H, item.x - ISLE_W / 2 / DOT, item.top - ISLE_TOP / DOT);
  }
  ctx.paint.setAntiAlias(true);
}

// 천장 등의 줄과 갓, 사슬에 매달린 통
export function drawMineHangings(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const mine = world.level.mine;
  if (!mine) return;
  const ceiling = world.cameraY - DRAW_BLEED / 2;
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < mine.lamps.length; i++) {
    const lamp = mine.lamps[i];
    if (!mineVisible(world, lamp.x, 30)) continue;
    // 줄은 갓 꼭지의 한 줄을 위로 늘인 것
    const image = sprites['mine-shade'];
    ctx.canvas.save();
    ctx.canvas.translate(0, ceiling);
    ctx.canvas.scale(1, (lamp.y - ceiling) * DOT);
    drawCell(ctx, image, 22, 2, 1, 1, lamp.x, 0);
    ctx.canvas.restore();
    drawCell(ctx, image, 0, 0, 44, 30, lamp.x - 22 / DOT, lamp.y - 4 / DOT);
  }
  const stopped = world.stopTime > 0;
  for (let i = 0; i < world.switches.length; i++) {
    const item = world.switches[i];
    if (!mineVisible(world, item.x, 40)) continue;
    const y = item.y + swingOf(item.time);
    for (let bottom = y - CHAIN_LIFT / DOT; bottom > ceiling; bottom -= CHAIN_H / DOT) {
      drawCell(ctx, sprites['mine-chain'], 0, 0, CHAIN_W, CHAIN_H, item.x - 13 / DOT, bottom - CHAIN_H / DOT);
    }
    drawCell(ctx, sprites['mine-barrel'], stopped ? BARREL_W : 0, 0, BARREL_W, BARREL_H, item.x - BARREL_W / 2 / DOT, y - BARREL_H / 2 / DOT);
  }
  ctx.paint.setAntiAlias(true);
}
