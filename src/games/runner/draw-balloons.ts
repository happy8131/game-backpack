import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import { BALLOON_RADIUS } from './physics';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 날아가는 도토리 그리기 (worklet, 2026-12-20 물풍선 대신 도토리). 날아가는 방향으로 빙글 돌린다.
// 도토리 그림(item-acorn, 2026-12-20 사용자가 만든 그림), 불러오기 전에는 코드 도형 (깍정이 + 갈색 몸)
const DRAW_HEIGHT = BALLOON_RADIUS * 2.8;
function acornShape(ctx: DrawContext, x: number, y: number, rotation: number): void {
  'worklet';
  const r = BALLOON_RADIUS;
  ctx.canvas.save();
  ctx.canvas.translate(x, y);
  ctx.canvas.rotate((rotation * 180) / Math.PI, 0, 0);
  // 몸
  fillCircle(ctx, { x: 0, y: 1, radius: r }, '#c98b4a');
  fillCircle(ctx, { x: -2, y: 2, radius: r * 0.35 }, '#e0a866');
  fillCircle(ctx, { x: 0, y: r + 0.5, radius: 1.5 }, '#8a5a2b');
  // 깍정이(모자)와 꼭지
  fillBox(ctx, { x: -r - 1, y: -r + 1, width: r * 2 + 2, height: r * 0.9 }, '#6b4423', r * 0.45);
  fillBox(ctx, { x: -1, y: -r - 3, width: 2, height: 4 }, '#4a2e17', 1);
  ctx.canvas.restore();
}

export function drawBalloons(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  const image = sprites['item-acorn'];
  for (const balloon of world.balloons) {
    const x = balloon.x - world.scroll;
    const rotation = world.time * 10 * Math.sign(balloon.vx);
    if (image) {
      drawSprite(ctx, image, x, balloon.y, (image.width() / image.height()) * DRAW_HEIGHT, DRAW_HEIGHT, { rotation });
      continue;
    }
    acornShape(ctx, x, balloon.y, rotation);
  }
}
