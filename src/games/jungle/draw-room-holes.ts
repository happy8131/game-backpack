import type { DrawContext } from '../action/drawing';
import { DOT, drawCell } from './dots';
import { clearShade, inDarkRoom, setShade, SHADE } from './room-shade';
import type { JungleSprites } from './sprites';
import { groundTopAt } from './terrain';
import type { JungleWorld } from './world';

// 걸어서 나가는 비밀의 방 (worklet, 2027-01-01): 왼쪽 벽의 들어온 굴과 오른쪽 벽의 빛이 새는 출구 굴

const HOLE_W = 66;
const HOLE_H = 80;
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
  const dark = inDarkRoom(world);
  if (dark) setShade(ctx, SHADE.holeIn);
  drawCell(ctx, sprites['violet-hole-in'], 0, 0, HOLE_W, HOLE_H, entry - HOLE_W / DOT, (groundTopAt(world.level.ground, entry + 4) ?? 215) - lift, { flip: true });
  if (dark) setShade(ctx, SHADE.holeOut, 0);
  drawCell(ctx, sprites['violet-hole-exit'], 0, 0, HOLE_W, HOLE_H, exit, (groundTopAt(world.level.ground, exit - 4) ?? 215) - lift);
  if (dark) clearShade(ctx);
  ctx.paint.setAntiAlias(true);
}
