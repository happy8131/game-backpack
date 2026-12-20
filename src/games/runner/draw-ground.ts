import { fillBox, fillPolygon, type DrawContext } from '../action/drawing';
import { pieceTop, type GroundPiece } from './ground';
import { courseToScreenX } from './obstacles';
import { RUNNER_WORLD_SIZE } from './physics';
import { fillPolygonPattern, themeTint } from './draw-textures';
import { SCENERY_PALETTES, type SceneryPalette } from './scenery-themes';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 땅 그리기 (2026-12-17, 높낮이 지형): 조각마다 윗면을 따라 흙과 풀(비탈은 비스듬히), 턱·틈 쪽 옆면.
// 기둥 구간의 조각은 같은 흙·풀로 옆 그늘과 풀 지붕을 더해 그린다. 세계 좌표로 그린다(화면 위아래 따라가기는 draw.ts)

const STRIPE_SPACING = 48;
// 기둥 윗면 풀이 옆으로 살짝 튀어나온 폭
const GRASS_LIP = 4;

// 왼쪽 옆면이 보이는지 (앞 조각과 틈이 있거나 앞 조각이 더 낮음)
function hasLeftFace(pieces: GroundPiece[], index: number): boolean {
  'worklet';
  if (index === 0) return false;
  const previous = pieces[index - 1];
  const piece = pieces[index];
  return previous.x + previous.width < piece.x - 0.5 || previous.top1 > piece.top0 + 1;
}

// 오른쪽 옆면이 보이는지 (다음 조각과 틈이 있거나 다음 조각이 더 낮음)
function hasRightFace(pieces: GroundPiece[], index: number): boolean {
  'worklet';
  if (index >= pieces.length - 1) return false;
  const next = pieces[index + 1];
  const piece = pieces[index];
  return piece.x + piece.width < next.x - 0.5 || next.top0 > piece.top1 + 1;
}

// 기둥 조각: 평지와 같은 흙·풀 색으로, 양옆에 그늘과 살짝 튀어나온 풀 지붕을 그려 기둥처럼 보이게 한다
function drawPillarPiece(ctx: DrawContext, piece: GroundPiece, x0: number, bottom: number, palette: SceneryPalette): void {
  'worklet';
  const top = piece.top0;
  const width = piece.width;
  fillBox(ctx, { x: x0, y: top, width, height: bottom - top }, palette.dirt);
  // 흙 줄무늬 (기둥마다 같은 자리)
  for (let y = top + 26; y < bottom; y += 44) {
    fillBox(ctx, { x: x0 + 10, y, width: Math.min(22, width - 20), height: 6 }, palette.dirtStripe);
    if (width > 60) fillBox(ctx, { x: x0 + width - 28, y: y + 22, width: 14, height: 6 }, palette.dirtStripe);
  }
  fillBox(ctx, { x: x0, y: top, width: 6, height: bottom - top }, palette.dirtStripe);
  fillBox(ctx, { x: x0 + width - 6, y: top, width: 6, height: bottom - top }, palette.dirtStripe);
  fillBox(ctx, { x: x0 - GRASS_LIP, y: top, width: width + GRASS_LIP * 2, height: 12 }, palette.grass, 5);
}

// 흙 무늬 한 장의 세계 크기, 풀 띠 높이(위로 솟은 풀 포함)와 풀 띠를 윗면보다 올려 그리는 양
const DIRT_SIZE = 72;
const GRASS_HEIGHT = 22;
const GRASS_RAISE = 7;

// 풀 띠 한 토막을 화면 x 구간 [a, b]에 그린다 (기울기는 조각 윗면을 따른다)
function drawGrassSpan(
  ctx: DrawContext,
  grass: NonNullable<RunnerSprites['edge-grass']>,
  gx0: number,
  g0: number,
  slope: number,
  a: number,
  b: number,
  tint: string | null
): void {
  'worklet';
  if (b - a < 1) return;
  const ya = g0 + slope * (a - gx0);
  const yb = g0 + slope * (b - gx0);
  fillPolygonPattern(ctx, [[a, ya], [b, yb], [b, yb + GRASS_HEIGHT], [a, ya + GRASS_HEIGHT]], grass, {
    x: gx0, y: g0, scale: GRASS_HEIGHT / grass.height(), slope, tileY: 'decal',
  });
  if (tint) fillPolygon(ctx, [[a, ya + 4], [b, yb + 4], [b, yb + GRASS_HEIGHT - 2], [a, ya + GRASS_HEIGHT - 2]], tint);
}

// 그림으로 땅 조각 하나 (2026-12-20): 흙 무늬로 채우고 윗면을 따라 풀 띠(비탈이면 기울여)를 얹는다
function drawPieceImage(
  ctx: DrawContext,
  world: RunnerWorld,
  sprites: RunnerSprites,
  piece: GroundPiece,
  x0: number,
  bottom: number,
  faces: { left: boolean; right: boolean }
): boolean {
  'worklet';
  const dirt = sprites['tile-dirt'];
  const grass = sprites['edge-grass'];
  if (dirt === null || grass === null) return false;
  const x1 = x0 + piece.width;
  const top0 = piece.top0;
  const top1 = piece.stone ? piece.top0 : piece.top1;
  // 흙: 코스에 붙어 함께 흐르게 무늬 시작을 코스 0에 맞춘다
  fillPolygonPattern(ctx, [[x0, top0], [x1, top1], [x1, bottom], [x0, bottom]], dirt, {
    x: -world.scroll, y: 0, scale: DIRT_SIZE / dirt.height(),
  });
  const tint = themeTint(world.theme);
  if (tint) fillPolygon(ctx, [[x0, top0], [x1, top1], [x1, bottom], [x0, bottom]], tint);
  // 옆면(턱·틈·기둥)은 진하게
  if (faces.left || piece.stone) fillBox(ctx, { x: x0, y: top0, width: 5, height: bottom - top0 }, 'rgba(60,30,10,0.45)');
  if (faces.right || piece.stone) fillBox(ctx, { x: x1 - 5, y: top1, width: 5, height: bottom - top1 }, 'rgba(60,30,10,0.45)');
  // 풀 띠 (기둥은 양옆으로 살짝 튀어나오게)
  const lip = piece.stone ? GRASS_LIP : 0;
  const gx0 = x0 - lip;
  const gx1 = x1 + lip;
  const slope = (top1 - top0) / piece.width;
  const g0 = top0 - GRASS_RAISE - slope * lip;
  // 물이 덮는 곳은 풀을 그리지 않는다 (2026-12-21: 물 위로 풀이 삐져나와 겹쳐 보이던 문제)
  let from = gx0;
  for (const water of world.waters) {
    const wx0 = courseToScreenX(world, water.x);
    const wx1 = wx0 + water.width;
    if (wx1 <= from || wx0 >= gx1) continue;
    drawGrassSpan(ctx, grass, gx0, g0, slope, from, Math.min(wx0, gx1), tint);
    from = Math.max(from, wx1);
  }
  drawGrassSpan(ctx, grass, gx0, g0, slope, from, gx1, tint);
  return true;
}

export function drawGround(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  const palette = SCENERY_PALETTES[world.theme];
  const bottom = world.camera + RUNNER_WORLD_SIZE.height + 30;
  const left = world.scroll - 20;
  const right = left + RUNNER_WORLD_SIZE.width + 40;
  const pieces = world.ground;
  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    if (piece.x + piece.width < left) continue;
    if (piece.x > right) break;
    const x0 = courseToScreenX(world, piece.x);
    const x1 = x0 + piece.width;
    if (drawPieceImage(ctx, world, sprites, piece, x0, bottom, { left: hasLeftFace(pieces, i), right: hasRightFace(pieces, i) })) continue;
    if (piece.stone) {
      drawPillarPiece(ctx, piece, x0, bottom, palette);
      continue;
    }
    fillPolygon(ctx, [[x0, piece.top0], [x1, piece.top1], [x1, bottom], [x0, bottom]], palette.dirt);
    // 땅 줄무늬 (코스에 붙어 함께 흐른다)
    const from = Math.max(piece.x, left);
    const to = Math.min(piece.x + piece.width, right);
    for (let cx = Math.ceil(from / STRIPE_SPACING) * STRIPE_SPACING; cx < to - 38; cx += STRIPE_SPACING) {
      const top = pieceTop(piece, cx);
      const sx = courseToScreenX(world, cx);
      fillBox(ctx, { x: sx, y: top + 26, width: 22, height: 6 }, palette.dirtStripe);
      fillBox(ctx, { x: sx + 24, y: top + 50, width: 14, height: 6 }, palette.dirtStripe);
    }
    fillPolygon(ctx, [[x0, piece.top0], [x1, piece.top1], [x1, piece.top1 + 10], [x0, piece.top0 + 10]], palette.grass);
    if (hasLeftFace(pieces, i)) fillBox(ctx, { x: x0, y: piece.top0, width: 5, height: bottom - piece.top0 }, palette.dirtStripe);
    if (hasRightFace(pieces, i)) fillBox(ctx, { x: x1 - 5, y: piece.top1, width: 5, height: bottom - piece.top1 }, palette.dirtStripe);
  }
}
