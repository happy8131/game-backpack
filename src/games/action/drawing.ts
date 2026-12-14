import { Skia, type SkCanvas, type SkPaint } from '@shopify/react-native-skia';

import type { Box, Circle } from './collision';

// 코드로 그리기 도구 (액션 게임 공통). 모두 worklet이라 game-canvas의 그리기 함수 안에서 부른다.
// 캐릭터·장애물은 게임 폴더의 draw-*.ts 에서 이 도구로 그리고, 나중에 그림 파일로 바꿀 때는 그 파일만 고친다.

// 그리기 함수가 받는 것: 캔버스와 색을 바꿔 쓰는 붓 하나 (좌표는 게임 세계 단위)
export type DrawContext = {
  canvas: SkCanvas;
  paint: SkPaint;
};

export function fillBox(ctx: DrawContext, box: Box, color: string, radius = 0): void {
  'worklet';
  ctx.paint.setColor(Skia.Color(color));
  const rect = Skia.XYWHRect(box.x, box.y, box.width, box.height);
  if (radius > 0) {
    ctx.canvas.drawRRect(Skia.RRectXY(rect, radius, radius), ctx.paint);
  } else {
    ctx.canvas.drawRect(rect, ctx.paint);
  }
}

export function fillCircle(ctx: DrawContext, circle: Circle, color: string): void {
  'worklet';
  ctx.paint.setColor(Skia.Color(color));
  ctx.canvas.drawCircle(circle.x, circle.y, circle.radius, ctx.paint);
}

// 화면 전체(게임 세계 전체)를 한 색으로 칠한다
export function fillBackground(ctx: DrawContext, width: number, height: number, color: string): void {
  'worklet';
  fillBox(ctx, { x: 0, y: 0, width, height }, color);
}
