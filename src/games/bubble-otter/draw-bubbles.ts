import { fillCircle, strokeCircle, type DrawContext } from '../action/drawing';
import type { Bubble } from './bubbles';
import { drawEnemyShape } from './draw-enemies';
import { drawBubbleSprite } from './draw-sprites';
import type { BubbleSprites } from './sprites';
import { BUBBLE_BLINK_SECONDS, BUBBLE_LIFE_SECONDS, BUBBLE_RADIUS, ESCAPE_SECONDS, ESCAPE_WARNING_SECONDS } from './physics';

// 방울 그리기 (worklet): 반투명 하늘색 안쪽, 흰 테두리, 왼쪽 위 반짝임. 떠 있을 때 살짝 숨쉬듯 커졌다 작아지고,
// 빈 방울은 터지기 직전에 깜빡인다. 적이 갇힌 방울은 안에 작은 적을 그리고, 빠져나오기 직전에는 흔들린다
const INSIDE = 'rgba(170, 225, 255, 0.35)';
const RIM = '#ffffff';
const SHINE = 'rgba(255, 255, 255, 0.85)';

const CAPTIVE_INSIDE = 'rgba(190, 235, 255, 0.55)';
// 갇힌 적은 방울 안에 들어가도록 이 비율로 줄여 그린다
const CAPTIVE_SCALE = 0.62;

function drawBubble(ctx: DrawContext, bubble: Bubble, sprites: BubbleSprites): void {
  'worklet';
  const left = BUBBLE_LIFE_SECONDS - bubble.age;
  // 빈 방울: 마지막 순간에는 점점 빠르게 깜빡인다
  if (bubble.captive === null && left < BUBBLE_BLINK_SECONDS && Math.sin(bubble.age * (18 + (BUBBLE_BLINK_SECONDS - left) * 14)) > 0.3) {
    return;
  }
  const breathe = bubble.state === 'floating' ? Math.sin(bubble.age * 3 + bubble.wobble) * 0.8 : 0;
  const radius = BUBBLE_RADIUS + breathe;
  if (bubble.captive !== null) {
    // 빠져나오기 직전에는 좌우로 흔들린다
    const held = bubble.age - bubble.trappedAt;
    const shake = held > ESCAPE_SECONDS - ESCAPE_WARNING_SECONDS ? Math.sin(bubble.age * 50) * 1.8 : 0;
    const x = bubble.x + shake;
    const enemyImage = sprites[`enemy-${bubble.captive}`];
    const captiveImage = sprites['bubble-captive'];
    // 그림: 갇힌 방울을 먼저 깔고 그 위에 작은 적
    if (captiveImage) {
      drawBubbleSprite(ctx, captiveImage, x, bubble.y, radius + 1, 0.9);
      drawEnemyShape(ctx, bubble.captive, x, bubble.y + 1, CAPTIVE_SCALE, bubble.captiveAngry, bubble.age * 2, 0, 1, enemyImage);
      return;
    }
    fillCircle(ctx, { x, y: bubble.y, radius: radius + 1 }, CAPTIVE_INSIDE);
    drawEnemyShape(ctx, bubble.captive, x, bubble.y + 1, CAPTIVE_SCALE, bubble.captiveAngry, bubble.age * 2, 0, 1, enemyImage);
    strokeCircle(ctx, { x, y: bubble.y, radius: radius + 1 }, RIM, 1.8, 0.95);
    fillCircle(ctx, { x: x - radius * 0.38, y: bubble.y - radius * 0.4, radius: radius * 0.22 }, SHINE);
    return;
  }
  const image = sprites.bubble;
  if (image) {
    drawBubbleSprite(ctx, image, bubble.x, bubble.y, radius, 0.85);
    return;
  }
  fillCircle(ctx, { x: bubble.x, y: bubble.y, radius }, INSIDE);
  strokeCircle(ctx, { x: bubble.x, y: bubble.y, radius }, RIM, 1.6, 0.9);
  fillCircle(ctx, { x: bubble.x - radius * 0.38, y: bubble.y - radius * 0.4, radius: radius * 0.22 }, SHINE);
}

export function drawBubbles(ctx: DrawContext, bubbles: readonly Bubble[], sprites: BubbleSprites): void {
  'worklet';
  for (const bubble of bubbles) drawBubble(ctx, bubble, sprites);
}
