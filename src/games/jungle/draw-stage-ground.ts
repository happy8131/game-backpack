import { ClipOp, Skia } from '@shopify/react-native-skia';

import { fillBox, type DrawContext } from '../action/drawing';
import { DOT, drawCell, tileArea } from './dots';
import type { GroundPiece, PlatformPiece } from './level';
import { DRAW_BLEED, JUNGLE_WORLD_SIZE } from './physics';
import { clearShade, inDarkRoom, setShade, SHADE } from './room-shade';
import type { JungleSprites } from './sprites';
import type { StageSpriteName } from './stage-sprites';
import { groundTopAt, pieceTop } from './terrain';
import type { JungleWorld } from './world';

// 정글 월드 땅 (worklet, 2026-12-31): 흙 무늬를 땅 모양대로 잘라 깔고, 윗면을 따라 흙길 띠를 두른다.
// 비탈은 띠를 좁게 잘라 높이를 맞춘다. 비밀의 방(코스 끝 뒤)은 보라 동굴 땅

// 띠 그림: [이어지는 띠 384][왼 끝 16][오른 끝 16], 밟는 높이는 위에서 14줄 아래
const STRIP = 384;
const CAP = 16;
const STRIP_H = 60;
const STRIP_TOP = 14;
// 비탈에서 띠를 자르는 폭 (점)
const SLICE = 4;
const ROCK_W = 60;
const ROCK_H = 200;
const CAP_U = CAP / DOT;

function viewLeft(world: JungleWorld): number {
  'worklet';
  return world.cameraX - 30;
}

function viewRight(world: JungleWorld): number {
  'worklet';
  return world.cameraX + JUNGLE_WORLD_SIZE.width + 30;
}

function viewBottom(world: JungleWorld): number {
  'worklet';
  return world.cameraY + JUNGLE_WORLD_SIZE.height + 260;
}

// 땅 그림 한 벌: 비밀의 방은 보라 동굴, amber는 호박빛 동굴(그 비밀의 방은 수정 박힌 보랏빛 동굴), 나머지는 숲 흙길
type Skin = { soil: StageSpriteName; strip: StageSpriteName; rocks: StageSpriteName };
const FOREST: Skin = { soil: 'soil', strip: 'path-strip', rocks: 'rocks' };
const CAVE: Skin = { soil: 'cave-soil', strip: 'cave-strip', rocks: 'rocks' };
const VIOLET: Skin = { soil: 'violet-soil', strip: 'violet-strip', rocks: 'violet-rocks' };
const AMBER: Skin = { soil: 'amber-soil', strip: 'amber-strip', rocks: 'amber-rocks' };
// 호박빛 동굴은 땅속으로 이만큼 내려갈 때마다 한 겹씩 어두워진다
const SHADE_STEP = 34;
const SHADE_LAYERS = 4;
// 광산의 석탄 땅은 금세 캄캄해진다
const MINE: Skin = { soil: 'mine-soil', strip: 'mine-strip', rocks: 'rocks' };
const MINE_STEP = 16;
const MINE_LAYERS = 7;

function skinOf(world: JungleWorld, cave: boolean): Skin {
  'worklet';
  if (world.level.scene === 'amber') return cave ? VIOLET : AMBER;
  if (world.level.scene === 'mine' && !cave) return MINE;
  return cave ? CAVE : FOREST;
}

// 띠 한 줄을 left~right에. capL·capR면 둥근 끝
function drawStrip(
  ctx: DrawContext,
  sprites: JungleSprites,
  skin: Skin,
  piece: GroundPiece,
  left: number,
  right: number,
  capL: boolean,
  capR: boolean
): void {
  'worklet';
  const image = sprites[skin.strip];
  const lift = STRIP_TOP / DOT;
  const from = capL ? piece.x + CAP_U : piece.x;
  const to = capR ? piece.x + piece.width - CAP_U : piece.x + piece.width;
  if (capL) drawCell(ctx, image, STRIP, 0, CAP, STRIP_H, piece.x, pieceTop(piece, piece.x) - lift);
  if (capR) drawCell(ctx, image, STRIP + CAP, 0, CAP, STRIP_H, to, pieceTop(piece, to) - lift);
  const slice = piece.end === undefined ? STRIP : SLICE;
  // 코스 좌표에 맞춘 점 칸부터 (화면이 움직여도 무늬가 떨리지 않게)
  let dot = Math.floor(Math.max(from, left) * DOT);
  const last = Math.min(to, right) * DOT;
  while (dot < last) {
    const sx = dot % STRIP;
    const start = Math.max(dot, from * DOT);
    const end = Math.min(dot + slice, dot - sx + STRIP, to * DOT);
    if (end > start) {
      const y = pieceTop(piece, (start + end) / 2 / DOT);
      drawCell(ctx, image, sx + (start - dot), 0, end - start, STRIP_H, start / DOT, y - lift);
    }
    dot = Math.min(dot + slice, dot - sx + STRIP);
  }
}

// 구덩이·턱 옆면에 쌓인 바위
function drawCliff(ctx: DrawContext, sprites: JungleSprites, skin: Skin, x: number, top: number, bottom: number, flip: boolean): void {
  'worklet';
  const w = ROCK_W / DOT;
  for (let y = top; y < bottom; y += ROCK_H / DOT) {
    const rows = Math.min(ROCK_H, (bottom - y) * DOT);
    drawCell(ctx, sprites[skin.rocks], 0, ROCK_H - rows, ROCK_W, rows, flip ? x - w : x, y, { flip });
  }
}

// 조각 끝이 드러나 있으면 이웃 땅 높이 (아무것도 없으면 화면 아래), 이어져 있으면 null
export function openEdge(world: JungleWorld, piece: GroundPiece, side: -1 | 1): number | null {
  'worklet';
  if (side < 0 ? piece.joinL : piece.joinR) return null;
  const x = side < 0 ? piece.x - 1 : piece.x + piece.width + 1;
  // 코스 양 끝은 이어진 것처럼 (바위도 둥근 끝도 없이)
  if (x < 0 || (piece.x < world.level.length && x >= world.level.length)) return null;
  const mine = pieceTop(piece, side < 0 ? piece.x : piece.x + piece.width);
  const next = groundTopAt(world.level.ground, x);
  if (next === null) return viewBottom(world);
  return next > mine + 4 ? next : null;
}

// 낮은 천장 바위: 위에서 내려온 덩어리와 아래 끝의 짧은 종유석
const FRINGE_LIFT = 7;

function drawRoofs(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, left: number, right: number): void {
  'worklet';
  for (let i = 0; i < world.level.roofs.length; i++) {
    const roof = world.level.roofs[i];
    const end = roof.x + roof.width;
    if (end < left || roof.x > right) continue;
    const top = world.cameraY - DRAW_BLEED;
    ctx.canvas.save();
    ctx.canvas.clipRect(Skia.XYWHRect(roof.x, top, roof.width, roof.bottom - top), ClipOp.Intersect, false);
    const from = Math.max(roof.x, left);
    const to = Math.min(end, right);
    // 옆면 무늬가 화면을 따라 움직이지 않게 천장 끝에서부터 위로 쌓는다
    const high = Math.max(top, world.cameraY - 300);
    tileArea(ctx, sprites['amber-soil'], from, high, to, roof.bottom, 0, 230);
    fillBox(ctx, { x: from, y: high, width: to - from, height: roof.bottom - high }, 'rgba(4, 2, 3, 0.3)');
    for (let y = roof.bottom - ROCK_H / DOT; y > high - ROCK_H / DOT; y -= ROCK_H / DOT) {
      drawCell(ctx, sprites['amber-rocks'], 0, 0, ROCK_W, ROCK_H, roof.x, y);
      drawCell(ctx, sprites['amber-rocks'], 0, 0, ROCK_W, ROCK_H, end - ROCK_W / DOT, y, { flip: true });
    }
    ctx.canvas.restore();
    ctx.canvas.save();
    ctx.canvas.clipRect(Skia.XYWHRect(roof.x, roof.bottom - FRINGE_LIFT, roof.width, 40), ClipOp.Intersect, false);
    tileArea(ctx, sprites['amber-fringe'], from, 0, to, roof.bottom + 40, roof.x, roof.bottom - FRINGE_LIFT, false);
    ctx.canvas.restore();
  }
}

export function drawStageGround(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const left = viewLeft(world);
  const right = viewRight(world);
  const bottom = viewBottom(world);
  const ground = world.level.ground;
  const dark = inDarkRoom(world);
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (piece.wall !== undefined || piece.x + piece.width < left || piece.x > right) continue;
    const cave = piece.x >= world.level.length;
    const from = Math.max(piece.x, left);
    const to = Math.min(piece.x + piece.width, right);
    const points = [Skia.Point(from, pieceTop(piece, from))];
    if (piece.end !== undefined) {
      for (let x = from + 6; x < to; x += 6) points.push(Skia.Point(x, pieceTop(piece, x)));
    }
    const highest = Math.min(pieceTop(piece, from), pieceTop(piece, to));
    points.push(Skia.Point(to, pieceTop(piece, to)), Skia.Point(to, bottom), Skia.Point(from, bottom));
    ctx.canvas.save();
    ctx.canvas.clipPath(Skia.Path.Polygon(points, true), ClipOp.Intersect, false);
    const skin = skinOf(world, cave);
    if (dark) setShade(ctx, SHADE.soil);
    tileArea(ctx, sprites[skin.soil], from, highest, to, bottom, 0, 230);
    const amber = world.level.scene === 'amber';
    if (amber) {
      for (let k = 1; k <= SHADE_LAYERS; k++) {
        const y = highest + SHADE_STEP * k;
        fillBox(ctx, { x: from, y, width: to - from, height: Math.max(0, bottom - y) }, 'rgba(4, 2, 3, 0.16)');
      }
    }
    const mine = world.level.scene === 'mine' && !cave;
    if (mine) {
      for (let k = 1; k <= MINE_LAYERS; k++) {
        const y = highest + MINE_STEP * k;
        fillBox(ctx, { x: from, y, width: to - from, height: Math.max(0, bottom - y) }, 'rgba(3, 2, 3, 0.2)');
      }
    }
    if (dark) setShade(ctx, SHADE.cliff);
    // 광산의 턱 옆면은 나무로 막는다 (draw-mine.ts)
    if (!mine && (!cave || amber)) {
      const openL = openEdge(world, piece, -1);
      const openR = openEdge(world, piece, 1);
      if (openL !== null) drawCliff(ctx, sprites, skin, piece.x, pieceTop(piece, piece.x) + 6, openL, false);
      if (openR !== null) drawCliff(ctx, sprites, skin, piece.x + piece.width, pieceTop(piece, piece.x + piece.width) + 6, openR, true);
    }
    ctx.canvas.restore();
  }
  if (dark) setShade(ctx, SHADE.strip);
  for (let i = 0; i < ground.length; i++) {
    const piece = ground[i];
    if (piece.wall !== undefined || piece.x + piece.width < left || piece.x > right) continue;
    const cave = piece.x >= world.level.length;
    drawStrip(ctx, sprites, skinOf(world, cave), piece, left, right, openEdge(world, piece, -1) !== null, openEdge(world, piece, 1) !== null);
  }
  if (dark) clearShade(ctx);
  drawRoofs(ctx, world, sprites, left, right);
  ctx.paint.setAntiAlias(true);
}

// 구덩이 위에 뜬 흙섬: 아래로 갈수록 좁아지는 흙덩이
const ISLAND_DEPTH = 74;

function drawFloatingEarth(ctx: DrawContext, sprites: JungleSprites, plat: PlatformPiece): void {
  'worklet';
  const { x, y, width } = plat;
  const points = [
    Skia.Point(x + 3, y + 4),
    Skia.Point(x + width - 3, y + 4),
    Skia.Point(x + width - 14, y + 24),
    Skia.Point(x + width * 0.76, y + 44),
    Skia.Point(x + width * 0.6, y + ISLAND_DEPTH),
    Skia.Point(x + width * 0.46, y + 54),
    Skia.Point(x + width * 0.3, y + 62),
    Skia.Point(x + width * 0.16, y + 34),
    Skia.Point(x + 8, y + 24),
  ];
  ctx.canvas.save();
  ctx.canvas.clipPath(Skia.Path.Polygon(points, true), ClipOp.Intersect, false);
  tileArea(ctx, sprites.soil, x, y, x + width, y + ISLAND_DEPTH, 0, 230);
  ctx.canvas.restore();
}

// 보랏빛 방의 선반 아래 막힌 굴: 왼쪽은 열려 있고 안으로 갈수록 어둡다
const TUNNEL_SHADES = 8;
const TUNNEL_BLOCK = 20;

function drawTunnelBack(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, plat: PlatformPiece): void {
  'worklet';
  const floor = groundTopAt(world.level.ground, plat.x + 14) ?? plat.y;
  const left = plat.x + 5;
  const width = plat.width - TUNNEL_BLOCK - 5;
  ctx.canvas.save();
  ctx.canvas.clipRect(Skia.XYWHRect(left, plat.y + 6, width, floor - plat.y), ClipOp.Intersect, false);
  tileArea(ctx, sprites['violet-soil'], left, plat.y, left + width, floor + 10, 60, 230);
  for (let k = 0; k < TUNNEL_SHADES; k++) {
    const x = left + (width * k) / TUNNEL_SHADES;
    fillBox(ctx, { x, y: plat.y, width: width / TUNNEL_SHADES, height: floor - plat.y + 10 }, `rgba(4, 3, 9, ${0.36 + k * 0.045})`);
  }
  tileArea(ctx, sprites['violet-fringe'], left, 0, left + width, floor, left, plat.y + 8, false);
  ctx.canvas.restore();
}

// 위층 길 (earth): 뒤쪽 어두운 흙벽과 양 끝 돌기둥
function drawUpperPathBack(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, plat: PlatformPiece): void {
  'worklet';
  const floorL = groundTopAt(world.level.ground, plat.x + 14);
  const floorR = groundTopAt(world.level.ground, plat.x + plat.width - 14);
  if (floorL === null || floorR === null) {
    drawFloatingEarth(ctx, sprites, plat);
    return;
  }
  const floor = Math.max(floorL, floorR);
  const left = plat.x + 10;
  const width = plat.width - 20;
  ctx.canvas.save();
  ctx.canvas.clipRect(Skia.XYWHRect(left, plat.y + 6, width, floor - plat.y), ClipOp.Intersect, false);
  const skin = skinOf(world, false);
  tileArea(ctx, sprites[skin.soil], left, plat.y, left + width, floor + 10, 60, 230);
  fillBox(ctx, { x: left, y: plat.y, width, height: floor - plat.y + 10 }, 'rgba(10, 8, 16, 0.5)');
  ctx.canvas.restore();
  drawCliff(ctx, sprites, skin, plat.x + 4, plat.y + 8, floorL + 4, false);
  drawCliff(ctx, sprites, skin, plat.x + plat.width - 4, plat.y + 8, floorR + 4, true);
}

// 야자수 그림: 서는 자리는 위에서 20줄 아래, 가운데 80줄째
const PALM_W = 160;
const PALM_H = 560;

// 땅보다 먼저 그리는 것: 위층 길 뒤 벽, 야자수
export function drawStagePlatformsBack(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const left = viewLeft(world);
  const right = viewRight(world);
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < world.level.platforms.length; i++) {
    const plat = world.level.platforms[i];
    if (plat.x + plat.width < left - 20 || plat.x > right + 20) continue;
    if (plat.look === 'earth') {
      if (plat.x >= world.level.length && world.level.scene === 'amber') drawTunnelBack(ctx, world, sprites, plat);
      else drawUpperPathBack(ctx, world, sprites, plat);
    }
    if (plat.look === 'palm') {
      const x = plat.x + plat.width / 2;
      const y = plat.y - 20 / DOT;
      const floor = (groundTopAt(world.level.ground, x) ?? viewBottom(world)) + 6;
      const rows = Math.min(PALM_H, (floor - y) * DOT);
      drawCell(ctx, sprites[i % 2 === 0 ? 'palm-1' : 'palm-2'], 0, 0, PALM_W, rows, x - PALM_W / 2 / DOT, y);
    }
  }
  ctx.paint.setAntiAlias(true);
}

// 땅 다음에 그리는 것: 위층 길 띠, 나무판
export function drawStagePlatforms(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const left = viewLeft(world);
  const right = viewRight(world);
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < world.level.platforms.length; i++) {
    const plat = world.level.platforms[i];
    if (plat.x + plat.width < left || plat.x > right) continue;
    const cave = plat.x >= world.level.length;
    if (plat.look === 'earth' || cave) {
      // 보랏빛 방의 선반은 오른쪽 바위 위로 이어진다
      drawStrip(ctx, sprites, skinOf(world, cave), { x: plat.x, width: plat.width, top: plat.y }, left, right, true, !(cave && world.level.scene === 'amber'));
      continue;
    }
    if (plat.look === 'palm' || plat.look === 'hidden' || plat.look === 'ledge') continue;
    for (let x = 0; x < plat.width; x += 128 / DOT) {
      drawCell(ctx, sprites.plank, 0, 0, Math.min(128, (plat.width - x) * DOT), 26, plat.x + x, plat.y - 8 / DOT);
    }
  }
  ctx.paint.setAntiAlias(true);
}
