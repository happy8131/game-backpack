import { FilterMode, MipmapMode, Skia, TileMode, type SkImage } from '@shopify/react-native-skia';

import type { DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import type { RunnerTheme } from './stages';

// 무늬 그림으로 채우기 (worklet, 2026-12-20 러너 땅·물·발판 그림). 땅은 오르막·내리막이 있어 한 장 그림이 아니라
// 이어 붙는 무늬(tile-dirt, tile-water, edge-grass)를 모양대로 채운다. 그림이 없으면 부르는 쪽이 도형으로 그린다.

export type PatternPlace = {
  // 무늬 한 장의 왼쪽 위가 놓이는 곳 (화면 x, 세계 y)
  x: number;
  y: number;
  // 그림 1칸이 세계 몇 칸인지
  scale: number;
  // 비탈을 따라 기울이기 (x가 1 늘 때 y가 늘어나는 양)
  slope?: number;
  // 세로로 반복할지 (아니면 위아래 끝 줄을 늘려 채움(clamp) 또는 비움(decal))
  tileY?: 'repeat' | 'clamp' | 'decal';
};

// 다각형을 무늬로 채운다
export function fillPolygonPattern(ctx: DrawContext, points: readonly (readonly [number, number])[], image: SkImage, place: PatternPlace): void {
  'worklet';
  if (points.length < 3) return;
  const matrix = Skia.Matrix();
  matrix.translate(place.x, place.y);
  if (place.slope) matrix.skew(0, place.slope);
  matrix.scale(place.scale, place.scale);
  const tileY = place.tileY === 'clamp' ? TileMode.Clamp : place.tileY === 'decal' ? TileMode.Decal : TileMode.Repeat;
  const shader = image.makeShaderOptions(TileMode.Repeat, tileY, FilterMode.Linear, MipmapMode.None, matrix);
  const path = Skia.Path.Polygon(
    points.map(([x, y]) => Skia.Point(x, y)),
    true
  );
  ctx.paint.setColor(Skia.Color('#ffffff'));
  ctx.paint.setShader(shader);
  ctx.canvas.drawPath(path, ctx.paint);
  ctx.paint.setShader(null);
}

// 노을·밤 구간에서 땅·물·발판에 덮는 빛 (낮·눈은 그대로)
export function themeTint(theme: RunnerTheme): string | null {
  'worklet';
  if (theme === 'sunset') return 'rgba(255, 120, 60, 0.16)';
  if (theme === 'night') return 'rgba(12, 20, 64, 0.42)';
  return null;
}

// 폭이 바뀌는 발판 그림: 양 끝(CAP 비율)은 그대로 두고 가운데만 늘린다. (x, y)는 왼쪽 위
const CAP = 0.28;

export function drawSlicedSprite(
  ctx: DrawContext,
  image: SkImage,
  x: number,
  y: number,
  width: number,
  height: number,
  tint: string | null
): void {
  'worklet';
  const imageWidth = image.width();
  const imageHeight = image.height();
  const capSource = imageWidth * CAP;
  const capWidth = capSource * (height / imageHeight);
  const options = tint ? { tint, tintAlpha: 1 } : {};
  if (width <= capWidth * 2 + 2) {
    drawSprite(ctx, image, x + width / 2, y + height / 2, width, height, options);
    return;
  }
  const middle = width - capWidth * 2;
  drawSprite(ctx, image, x + capWidth / 2, y + height / 2, capWidth, height, {
    ...options,
    source: { x: 0, y: 0, width: capSource, height: imageHeight },
  });
  drawSprite(ctx, image, x + capWidth + middle / 2, y + height / 2, middle + 1, height, {
    ...options,
    source: { x: capSource, y: 0, width: imageWidth - capSource * 2, height: imageHeight },
  });
  drawSprite(ctx, image, x + width - capWidth / 2, y + height / 2, capWidth, height, {
    ...options,
    source: { x: imageWidth - capSource, y: 0, width: capSource, height: imageHeight },
  });
}
