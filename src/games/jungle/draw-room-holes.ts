import type { DrawContext } from '../action/drawing';
import { DOT, drawCell } from './dots';
import { clearShade, inDarkRoom, setShade, SHADE } from './room-shade';
import type { JungleSprites } from './sprites';
import { groundTopAt } from './terrain';
import type { JungleWorld } from './world';

// 걸어서 나가는 비밀의 방 (worklet, 2027-01-01): 왼쪽 벽의 들어온 굴과 오른쪽 벽의 빛이 새는 출구 굴

const HOLE_W = 66;
const HOLE_H = 80;
// 광산 방: 부서진 널 굴과 반듯한 나무 문
const MINE_W = 76;
const MINE_H = 94;
// 들어온 굴이 뚫린 왼쪽 벽 폭 (방 왼쪽에서부터)
const LEFT_WALL = 40;

export function drawRoomHoles(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (world.bonusRoom < 0) return;
  const room = world.level.bonusRooms[world.bonusRoom];
  if (room.exit === undefined) return;
  const entry = room.x + LEFT_WALL;
  const exit = room.x + room.exit;
  const lift = (HOLE_H - 2) / DOT;
  ctx.paint.setAntiAlias(false);
  if (world.level.scene === 'mine') {
    const up = (MINE_H - 2) / DOT;
    drawCell(ctx, sprites['mine-hole'], 0, 0, MINE_W, MINE_H, entry - (MINE_W - 1) / DOT, (groundTopAt(world.level.ground, entry + 4) ?? 215) - up, { flip: true });
    drawCell(ctx, sprites['mine-exit'], 0, 0, MINE_W, MINE_H, exit - 1 / DOT, (groundTopAt(world.level.ground, exit - 4) ?? 215) - up);
    ctx.paint.setAntiAlias(true);
    return;
  }
  const dark = inDarkRoom(world);
  if (dark) setShade(ctx, SHADE.holeIn);
  drawCell(ctx, sprites['violet-hole-in'], 0, 0, HOLE_W, HOLE_H, entry - HOLE_W / DOT, (groundTopAt(world.level.ground, entry + 4) ?? 215) - lift, { flip: true });
  if (dark) setShade(ctx, SHADE.holeOut, 0);
  drawCell(ctx, sprites['violet-hole-exit'], 0, 0, HOLE_W, HOLE_H, exit, (groundTopAt(world.level.ground, exit - 4) ?? 215) - lift);
  if (dark) clearShade(ctx);
  ctx.paint.setAntiAlias(true);
}
