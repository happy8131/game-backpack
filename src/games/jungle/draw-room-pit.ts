import { ClipOp, Skia } from '@shopify/react-native-skia';

import type { DrawContext } from '../action/drawing';
import { DOT, drawCell, tileArea } from './dots';
import { JUNGLE_WORLD_SIZE } from './physics';
import { clearShade, inDarkRoom, setShade, SHADE } from './room-shade';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 대포통 방의 낭떠러지 (worklet, 2027-01-01): 안쪽 보랏빛 뾰족 바위 두 겹과 화면 앞을 지나가는 검은 바위

const PIT_TOP = 180;
const FAR_RATE = 0.7;
const NEAR_RATE = 0.85;
const FRONT_RATE = 1.25;
const SPIKE_W = 84;
const SPIKE_H = 540;
// 앞 바위: 방 안 자리, 위 끝 높이, 모양
const FRONT: readonly (readonly [number, number, number])[] = [
  [335, 173, 0], [392, 215, 1], [540, 199, 2], [720, 169, 0], [772, 217, 1], [930, 195, 2], [1060, 171, 0], [1230, 189, 2], [1290, 219, 1],
];

export function drawRoomPit(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (world.bonusRoom < 0) return;
  const room = world.level.bonusRooms[world.bonusRoom];
  if (!room.pit) return;
  const left = room.x + room.pit.from;
  const right = room.x + room.pit.to;
  const shift = world.cameraX - room.x;
  ctx.canvas.save();
  ctx.canvas.clipRect(Skia.XYWHRect(left, PIT_TOP - 10, right - left, 400), ClipOp.Intersect, false);
  ctx.paint.setAntiAlias(false);
  const dark = inDarkRoom(world);
  if (dark) setShade(ctx, SHADE.pitFar);
  tileArea(ctx, sprites['violet-pit-far'], left, 0, right, PIT_TOP + 1, world.cameraX - shift * FAR_RATE, PIT_TOP, false);
  if (dark) setShade(ctx, SHADE.pitNear);
  tileArea(ctx, sprites['violet-pit-near'], left, 0, right, PIT_TOP + 1, world.cameraX - shift * NEAR_RATE, PIT_TOP, false);
  if (dark) clearShade(ctx);
  ctx.paint.setAntiAlias(true);
  ctx.canvas.restore();
}

// 어두운 방: 화면 앞을 지나가는 돌기둥 (타이어 섬이 다니는 곳 밖에만)
const PILLAR_RATE = 1.35;
const PILLAR_W = 56;
const PILLAR_H = 700;

export function drawRoomPillars(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (world.bonusRoom < 0) return;
  const room = world.level.bonusRooms[world.bonusRoom];
  if (!room.pillars) return;
  const middle = world.cameraX + JUNGLE_WORLD_SIZE.width / 2;
  const tall = PILLAR_H / DOT;
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < room.pillars.length; i++) {
    const x = middle + (room.x + room.pillars[i] - middle) * PILLAR_RATE;
    if (Math.abs(x - middle) > JUNGLE_WORLD_SIZE.width / 2 + 40) continue;
    for (let y = world.cameraY - tall; y < world.cameraY + JUNGLE_WORLD_SIZE.height + 300; y += tall) {
      drawCell(ctx, sprites['dusk-pillar'], 0, 0, PILLAR_W, PILLAR_H, x - PILLAR_W / 2 / DOT, y);
    }
  }
  ctx.paint.setAntiAlias(true);
}

export function drawRoomFrontSpikes(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (world.bonusRoom < 0) return;
  const room = world.level.bonusRooms[world.bonusRoom];
  if (!room.pit || room.dark) return;
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < FRONT.length; i++) {
    const [at, top, shape] = FRONT[i];
    const x = world.cameraX + at - (world.cameraX - room.x) * FRONT_RATE;
    if (x < world.cameraX - 170 || x > world.cameraX + JUNGLE_WORLD_SIZE.width + 170) continue;
    drawCell(ctx, sprites['violet-spike-front'], shape * SPIKE_W, 0, SPIKE_W, SPIKE_H, x - SPIKE_W / 2 / DOT, top);
  }
  ctx.paint.setAntiAlias(true);
}
