import { FilterMode, MipmapMode, Skia, TileMode, type SkImage } from '@shopify/react-native-skia';

import { fillBox, strokeLine, type DrawContext } from '../action/drawing';
import { HEIGHT_LIFT } from './draw-ball';
import { COURT, NET_HEIGHT, TENNIS_WORLD_SIZE } from './physics';
import type { TennisSprites } from './sprites';

// 그림이 없을 때 하드 코트 색
const APRON = '#2a5c8a';
const SURFACE = '#3b7fc2';
const LINE = '#f4f7fb';
const LINE_WIDTH = 2;
const NET_TAPE = '#ffffff';

// 바닥 무늬 칸 크기 (화면 단위)
const TILE_SIZE = 72;

// 사각형을 무늬 그림으로 채운다 (반복)
function fillRectPattern(ctx: DrawContext, x: number, y: number, width: number, height: number, image: SkImage): void {
  'worklet';
  const matrix = Skia.Matrix();
  matrix.translate(x, y);
  matrix.scale(TILE_SIZE / image.width(), TILE_SIZE / image.height());
  const shader = image.makeShaderOptions(TileMode.Repeat, TileMode.Repeat, FilterMode.Linear, MipmapMode.None, matrix);
  ctx.paint.setColor(Skia.Color('#ffffff'));
  ctx.paint.setShader(shader);
  ctx.canvas.drawRect(Skia.XYWHRect(x, y, width, height), ctx.paint);
  ctx.paint.setShader(null);
}

// 코트: 바깥 바닥, 코트 바닥(그림 무늬, 없으면 단색), 단식 선·서비스 선·가운데 선 (선은 판정과 맞추려고 코드로)
export function drawCourt(ctx: DrawContext, sprites: TennisSprites): void {
  'worklet';
  const apron = sprites['tile-apron'];
  const surface = sprites['tile-court'];
  // 바깥 바닥은 세계 밖(화면 양옆·위아래 남는 곳)까지 넉넉히 채운다 (2026-12-23 "좌우 여백 꽉 채워")
  const w = TENNIS_WORLD_SIZE.width;
  const h = TENNIS_WORLD_SIZE.height;
  if (apron) fillRectPattern(ctx, -w, -h / 2, w * 3, h * 2, apron);
  else fillBox(ctx, { x: -w, y: -h / 2, width: w * 3, height: h * 2 }, APRON);
  if (surface) fillRectPattern(ctx, COURT.left, COURT.top, COURT.right - COURT.left, COURT.bottom - COURT.top, surface);
  else fillBox(ctx, { x: COURT.left, y: COURT.top, width: COURT.right - COURT.left, height: COURT.bottom - COURT.top }, SURFACE);
  const corners = [
    [COURT.left, COURT.top, COURT.right, COURT.top],
    [COURT.left, COURT.bottom, COURT.right, COURT.bottom],
    [COURT.left, COURT.top, COURT.left, COURT.bottom],
    [COURT.right, COURT.top, COURT.right, COURT.bottom],
    [COURT.left, COURT.serviceTop, COURT.right, COURT.serviceTop],
    [COURT.left, COURT.serviceBottom, COURT.right, COURT.serviceBottom],
    [COURT.centerX, COURT.serviceTop, COURT.centerX, COURT.serviceBottom],
    // 끝줄 가운데 표시
    [COURT.centerX, COURT.top, COURT.centerX, COURT.top + 8],
    [COURT.centerX, COURT.bottom - 8, COURT.centerX, COURT.bottom],
  ];
  for (const [x1, y1, x2, y2] of corners) strokeLine(ctx, { x: x1, y: y1 }, { x: x2, y: y2 }, LINE, LINE_WIDTH);
}

// 네트: 위에서 보면 얇은 띠 (높이는 그림자처럼 살짝 위로 띄워 보인다)
// 네트 (2026-12-23 그물망): 반투명 그물(가로·세로 줄) 위에 흰 띠, 가운데 흰 끈, 양쪽 기둥.
// 높이는 공 높이 그리기와 같은 비율(HEIGHT_LIFT)이라 공이 네트 위를 넘는 모습이 맞는다
const MESH_STEP_X = 4;
const MESH_STEP_Y = 3.5;
const MESH_LINE = 'rgba(232, 238, 245, 0.5)';
const MESH_BACK = 'rgba(16, 20, 26, 0.55)';

export function drawNet(ctx: DrawContext): void {
  'worklet';
  const lift = NET_HEIGHT * HEIGHT_LIFT;
  const left = COURT.left - 14;
  const right = COURT.right + 14;
  const width = right - left;
  const top = COURT.netY - lift;
  const bottom = COURT.netY;
  // 바닥 그림자
  fillBox(ctx, { x: left, y: bottom - 1, width, height: 5 }, 'rgba(0, 0, 0, 0.28)');
  // 그물 바탕 (코트가 비쳐 보이게 반투명)
  fillBox(ctx, { x: left, y: top, width, height: lift }, MESH_BACK);
  // 그물 줄
  for (let x = left + MESH_STEP_X; x < right; x += MESH_STEP_X) {
    strokeLine(ctx, { x, y: top }, { x, y: bottom }, MESH_LINE, 0.7);
  }
  for (let y = top + MESH_STEP_Y; y < bottom; y += MESH_STEP_Y) {
    strokeLine(ctx, { x: left, y }, { x: right, y }, MESH_LINE, 0.7);
  }
  // 아래 줄, 가운데 끈, 위 흰 띠
  strokeLine(ctx, { x: left, y: bottom }, { x: right, y: bottom }, '#2a3038', 1.5);
  fillBox(ctx, { x: COURT.centerX - 1.5, y: top, width: 3, height: lift }, NET_TAPE);
  fillBox(ctx, { x: left, y: top - 3, width, height: 3.5 }, NET_TAPE);
  // 기둥
  fillBox(ctx, { x: left - 5, y: top - 6, width: 5, height: lift + 8 }, '#c9ced6', 2);
  fillBox(ctx, { x: right, y: top - 6, width: 5, height: lift + 8 }, '#c9ced6', 2);
}
