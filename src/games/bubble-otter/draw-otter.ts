import { fillBox, fillCircle, fillPolygon, strokeLine, type DrawContext } from '../action/drawing';
import { drawOtterSprite } from './draw-sprites';
import { OTTER_HEIGHT } from './physics';
import type { BubbleSprites } from './sprites';
import type { Otter } from './world';

// 해달 그리기 (worklet): 갈색 몸, 밝은 얼굴, 까만 눈·코, 수염, 꼬리. 바라보는 쪽으로 얼굴을 돌린다.
// 걸을 때 몸이 살짝 통통 튄다
const FUR = '#8a5a3b';
const FUR_DARK = '#6b4329';
const FACE = '#e8cfa8';
const EYE = '#1f1a17';
const NOSE = '#3b2a22';
const WHISKER = '#5a4636';

// shotAgo: 마지막으로 방울을 쏜 뒤 흐른 시간 (쏘기 그림), time: 숨쉬기용 시간
export function drawOtter(
  ctx: DrawContext,
  otter: Otter,
  invincible: number,
  sprites: BubbleSprites,
  shotAgo: number,
  time: number
): void {
  'worklet';
  // 맞은 뒤 무적 동안 깜빡인다
  if (invincible > 0 && Math.sin(invincible * 30) > 0.3) return;
  const f = otter.facing;
  const walking = otter.grounded && otter.walkTime > 0;
  // 그림이 있으면 그림으로 (걸을 때 뒤뚱거림은 그림 쪽에서)
  if (drawOtterSprite(ctx, sprites, otter.x, otter.y, otter, shotAgo, time)) return;
  const bob = walking ? Math.abs(Math.sin(otter.walkTime * 16)) * 2 : 0;
  const footY = otter.y - bob;
  const cx = otter.x;
  const top = footY - OTTER_HEIGHT;

  // 꼬리 (뒤쪽)
  fillPolygon(
    ctx,
    [
      [cx - f * 6, footY - 6],
      [cx - f * 16, footY - 2],
      [cx - f * 6, footY - 1],
    ],
    FUR_DARK
  );
  // 몸통과 배
  fillBox(ctx, { x: cx - 9, y: top + 8, width: 18, height: 14 }, FUR, 7);
  fillBox(ctx, { x: cx - 5 + f * 1, y: top + 11, width: 10, height: 9 }, FACE, 5);
  // 발
  fillBox(ctx, { x: cx - 8, y: footY - 3, width: 6, height: 3 }, FUR_DARK, 1.5);
  fillBox(ctx, { x: cx + 2, y: footY - 3, width: 6, height: 3 }, FUR_DARK, 1.5);
  // 머리, 귀, 얼굴
  const headX = cx + f * 2;
  const headY = top + 6;
  fillCircle(ctx, { x: headX - 6, y: headY - 6, radius: 2.6 }, FUR_DARK);
  fillCircle(ctx, { x: headX + 6, y: headY - 6, radius: 2.6 }, FUR_DARK);
  fillCircle(ctx, { x: headX, y: headY, radius: 8 }, FUR);
  fillCircle(ctx, { x: headX + f * 2.5, y: headY + 2.5, radius: 4.6 }, FACE);
  fillCircle(ctx, { x: headX + f * 1 - 2.6, y: headY - 1.5, radius: 1.3 }, EYE);
  fillCircle(ctx, { x: headX + f * 1 + 2.6, y: headY - 1.5, radius: 1.3 }, EYE);
  fillCircle(ctx, { x: headX + f * 3, y: headY + 1.6, radius: 1.4 }, NOSE);
  // 수염
  const whiskerX = headX + f * 5;
  strokeLine(ctx, { x: whiskerX, y: headY + 2.5 }, { x: whiskerX + f * 6, y: headY + 1.5 }, WHISKER, 0.8);
  strokeLine(ctx, { x: whiskerX, y: headY + 3.5 }, { x: whiskerX + f * 6, y: headY + 4.5 }, WHISKER, 0.8);
}
