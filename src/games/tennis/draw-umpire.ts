import type { DrawContext } from '../action/drawing';
import { drawSprite, fitSprite } from '../action/sprites';
import { fillShadow } from './draw-ball';
import { UMPIRE } from './physics';
import type { TennisSprites } from './sprites';

// 심판 의자: 왼쪽 네트 기둥 옆 (그림이 없으면 그리지 않는다)
export function drawUmpire(ctx: DrawContext, sprites: TennisSprites): void {
  'worklet';
  const image = sprites.umpire;
  if (!image) return;
  const size = fitSprite(image, UMPIRE.height, UMPIRE.height);
  fillShadow(ctx, UMPIRE.x, UMPIRE.footY - 2, size.width * 1.1, 8, 0.28);
  drawSprite(ctx, image, UMPIRE.x, UMPIRE.footY - size.height / 2, size.width, size.height);
}
