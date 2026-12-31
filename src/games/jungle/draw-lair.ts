import { ClipOp } from '@shopify/react-native-skia';

import type { DrawContext } from '../action/drawing';
import { DOT, drawCell, drawFrame, drawStanding } from './dots';
import { JUNGLE_WORLD_SIZE } from './physics';
import type { JungleSprites } from './sprites';
import { RUBBLE_SECONDS, STALACTITE_Y } from './stalactites';
import type { JungleBoss, JungleWorld } from './world';

// 두더지 대장의 굴 (worklet, 2027-01-01, 정글 월드 5스테이지): 간판, 돌 발판, 과일 더미, 오르내리는 문, 종유석, 대장의 김과 왕관

// 문 그림: 윗변에서 261줄까지는 위로 이어 붙일 수 있다
const GATE_W = 66;
const GATE_H = 300;
const GATE_REPEAT = 262;
const GATE_BOTTOM = 219;
// 다 올라갔을 때 올라간 높이, 문이 나오는 천장 높이
const GATE_LIFT = 150;
const GATE_CEILING = 52;

function drawGates(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const { canvas } = ctx;
  const lintel = sprites['lair-lintel'];
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    if (!wall.gate || wall.x < world.cameraX - 120 || wall.x > world.cameraX + JUNGLE_WORLD_SIZE.width + 60) continue;
    const y = GATE_BOTTOM - GATE_H / DOT - (1 - wall.shut) * GATE_LIFT;
    canvas.save();
    canvas.clipRect({ x: wall.x - 20, y: GATE_CEILING, width: 90, height: 260 }, ClipOp.Intersect, false);
    drawCell(ctx, sprites['lair-gate'], 0, 0, GATE_W, GATE_H, wall.x - 6, y);
    drawCell(ctx, sprites['lair-gate'], 0, 0, GATE_W, GATE_REPEAT, wall.x - 6, y - GATE_REPEAT / DOT);
    canvas.restore();
    // 문이 드나드는 돌기둥
    if (lintel) drawCell(ctx, lintel, 0, 0, lintel.width(), lintel.height(), wall.x + 15 - lintel.width() / 2 / DOT, GATE_CEILING - 24);
  }
}

function drawStalactites(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const spike = sprites['lair-spike'];
  const root = sprites['lair-root'];
  for (let i = 0; i < world.stalactites.length; i++) {
    const item = world.stalactites[i];
    if (item.x < world.cameraX - 60 || item.x > world.cameraX + JUNGLE_WORLD_SIZE.width + 60) continue;
    if (item.state === 'rubble') {
      drawStanding(ctx, sprites['lair-spike-bits'], item.x, item.y + 2, { alpha: item.time / RUBBLE_SECONDS });
    } else if (spike) {
      const shake = item.state === 'crack' ? Math.sin(world.time * 70 + item.x) * 1.2 : 0;
      const image = item.state === 'hang' ? spike : sprites['lair-spike-crack'];
      drawCell(ctx, image, 0, 0, spike.width(), spike.height(), item.x - spike.width() / 2 / DOT + shake, item.y);
    }
    if (root) drawCell(ctx, root, 0, 0, root.width(), root.height(), item.x - root.width() / 2 / DOT, STALACTITE_Y - 4);
  }
}

// 주인공 뒤에 놓이는 것들
export function drawLair(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (world.level.scene !== 'lair') return;
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < world.level.props.length; i++) {
    const prop = world.level.props[i];
    drawStanding(ctx, sprites[prop.kind === 'sign' ? 'lair-sign' : 'lair-pile'], prop.x, prop.y);
  }
  const ledge = sprites['lair-ledge'];
  for (let i = 0; i < world.level.platforms.length; i++) {
    const plat = world.level.platforms[i];
    if (plat.look !== 'ledge' || !ledge) continue;
    drawCell(ctx, ledge, 0, 0, ledge.width(), ledge.height(), plat.x + plat.width / 2 - ledge.width() / 2 / DOT, plat.y - 3 / DOT);
  }
  drawGates(ctx, world, sprites);
  drawStalactites(ctx, world, sprites);
  ctx.paint.setAntiAlias(true);
}

// 화난 대장 머리에서 나는 김
export function drawSteam(ctx: DrawContext, boss: JungleBoss, sprites: JungleSprites, time: number): void {
  'worklet';
  for (let k = 0; k < 2; k++) {
    const frame = Math.floor(time * 8 + k * 2) % 4;
    if (frame > 2) continue;
    drawFrame(ctx, sprites['lair-steam'], frame, 3, boss.x - boss.facing * (k === 0 ? 14 : -9), boss.y - 56 - frame * 6 - k * 2);
  }
}

// 벗겨져 데구루루 구르는 왕관
export function drawCrown(ctx: DrawContext, boss: JungleBoss, sprites: JungleSprites): void {
  'worklet';
  const turn = ((Math.floor(boss.crownX / 14) % 4) + 4) % 4;
  drawFrame(ctx, sprites['lair-crown'], turn, 4, boss.crownX, boss.crownY);
}
