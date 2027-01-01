import { FilterMode, MipmapMode, Skia, type SkImage } from '@shopify/react-native-skia';

import type { DrawContext } from '../action/drawing';

// 한 픽셀 = 한 점으로 저장한 도트 그림을 흐려지지 않게 그린다 (worklet).
// 여러 칸이 한 장에 든 그림은 원본 안의 자리(sx, sy, sw, sh)를 골라 그린다

// 게임 1단위에 들어가는 점 수 (두더지 대장 89점 = 키 58, sprite-poses.ts와 같다)
export const DOT = 89 / 58;

export type CellOptions = { flip?: boolean; alpha?: number; scale?: number };

// 왼쪽 위가 (x, y)에 오게. 좌표는 게임 단위, 원본 자리는 점
export function drawCell(
  ctx: DrawContext,
  image: SkImage | null,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  x: number,
  y: number,
  options: CellOptions = {}
): void {
  'worklet';
  if (!image || sw <= 0 || sh <= 0) return;
  const { canvas, paint } = ctx;
  const scale = (options.scale ?? 1) / DOT;
  const width = sw * scale;
  paint.setColor(Skia.Color('#ffffff'));
  paint.setAlphaf(options.alpha ?? 1);
  if (options.flip) {
    canvas.save();
    canvas.translate(x * 2 + width, 0);
    canvas.scale(-1, 1);
  }
  canvas.drawImageRectOptions(
    image,
    Skia.XYWHRect(sx, sy, sw, sh),
    Skia.XYWHRect(x, y, width, sh * scale),
    FilterMode.Nearest,
    MipmapMode.None,
    paint
  );
  if (options.flip) canvas.restore();
  paint.setAlphaf(1);
}

// 가로로 늘어선 칸 묶음에서 frame번째 칸을 가운데 (x, y)에
export function drawFrame(
  ctx: DrawContext,
  image: SkImage | null,
  frame: number,
  frames: number,
  x: number,
  y: number,
  options: CellOptions = {}
): void {
  'worklet';
  if (!image) return;
  const w = image.width() / frames;
  const h = image.height();
  const scale = (options.scale ?? 1) / DOT;
  drawCell(ctx, image, frame * w, 0, w, h, x - (w * scale) / 2, y - (h * scale) / 2, options);
}

// 그림 전체를 아래 가운데가 (x, y)에 오게
export function drawStanding(ctx: DrawContext, image: SkImage | null, x: number, y: number, options: CellOptions = {}): void {
  'worklet';
  if (!image) return;
  const scale = (options.scale ?? 1) / DOT;
  drawCell(ctx, image, 0, 0, image.width(), image.height(), x - (image.width() * scale) / 2, y - image.height() * scale, options);
}

// 옆·위아래로 이어지는 무늬를 left~right, top~bottom이 덮이게 깐다 (자르는 일은 부르는 쪽에서). (originX, originY)가 무늬 시작점
export function tileArea(
  ctx: DrawContext,
  image: SkImage | null,
  left: number,
  top: number,
  right: number,
  bottom: number,
  originX: number,
  originY: number,
  repeatY = true,
  alpha = 1
): void {
  'worklet';
  if (!image) return;
  const w = image.width() / DOT;
  const h = image.height() / DOT;
  const firstX = originX + Math.floor((left - originX) / w) * w;
  const firstY = repeatY ? originY + Math.floor((top - originY) / h) * h : originY;
  for (let x = firstX; x < right; x += w) {
    for (let y = firstY; y < bottom; y += h) {
      drawCell(ctx, image, 0, 0, image.width(), image.height(), x, y, { alpha });
      if (!repeatY) break;
    }
  }
}

// 그림 맨 윗줄을 위로 길게 늘인다 (화면이 높이 올라가 배경 윗선이 보일 때)
export function stretchTop(ctx: DrawContext, image: SkImage | null, left: number, right: number, originX: number, top: number, height: number): void {
  'worklet';
  if (!image) return;
  const w = image.width() / DOT;
  ctx.canvas.save();
  ctx.canvas.translate(0, top - height);
  ctx.canvas.scale(1, height * DOT);
  for (let x = originX + Math.floor((left - originX) / w) * w; x < right; x += w) drawCell(ctx, image, 0, 0, image.width(), 1, x, 0);
  ctx.canvas.restore();
}
