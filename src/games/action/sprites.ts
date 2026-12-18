import { BlendMode, Skia, type SkImage } from '@shopify/react-native-skia';

import type { DrawContext } from './drawing';

// 그림(이미지) 그리기 (액션 게임 공통, worklet). 그림은 앱 안의 PNG를 useImage로 불러와 넘겨받는다.

export type SpriteRect = { x: number; y: number; width: number; height: number };

export type SpriteOptions = {
  // 가운데를 축으로 시계 방향으로 돌리는 각도(라디안)
  rotation?: number;
  // 전체 투명도 (0~1)
  alpha?: number;
  // 그림 모양 그대로 이 색을 덧칠한다 (맞아서 하얗게 번쩍임, 화남 빨강 등)
  tint?: string;
  tintAlpha?: number;
  // 그림의 일부만 그릴 때 원본 안의 영역 (픽셀). 없으면 전체
  source?: SpriteRect;
  // 좌우로 뒤집어 그린다 (오른쪽을 보는 그림을 왼쪽으로)
  flipX?: boolean;
};

// 그림 비율을 지키며 maxWidth × maxHeight 상자 안에 들어가는 크기
export function fitSprite(image: SkImage, maxWidth: number, maxHeight: number): { width: number; height: number } {
  'worklet';
  const scale = Math.min(maxWidth / image.width(), maxHeight / image.height());
  return { width: image.width() * scale, height: image.height() * scale };
}

// (x, y)를 가운데로 width × height 크기로 그린다
export function drawSprite(
  ctx: DrawContext,
  image: SkImage,
  x: number,
  y: number,
  width: number,
  height: number,
  options: SpriteOptions = {}
): void {
  'worklet';
  const { canvas, paint } = ctx;
  const { rotation = 0, alpha = 1, tint, tintAlpha = 0, source, flipX = false } = options;
  const src = source
    ? Skia.XYWHRect(source.x, source.y, source.width, source.height)
    : Skia.XYWHRect(0, 0, image.width(), image.height());
  const dst = Skia.XYWHRect(x - width / 2, y - height / 2, width, height);
  canvas.save();
  if (rotation !== 0) canvas.rotate((rotation * 180) / Math.PI, x, y);
  if (flipX) {
    canvas.translate(x, 0);
    canvas.scale(-1, 1);
    canvas.translate(-x, 0);
  }
  paint.setColor(Skia.Color('#ffffff'));
  paint.setAlphaf(alpha);
  canvas.drawImageRect(image, src, dst, paint);
  if (tint && tintAlpha > 0) {
    paint.setColorFilter(Skia.ColorFilter.MakeBlend(Skia.Color(tint), BlendMode.SrcIn));
    paint.setAlphaf(alpha * tintAlpha);
    canvas.drawImageRect(image, src, dst, paint);
    paint.setColorFilter(null);
  }
  paint.setAlphaf(1);
  canvas.restore();
}
