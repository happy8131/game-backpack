import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { ITEM_SIZE } from './physics';
import type { SkyShooterWorld } from './world';

// 아이템 그리기 (worklet): 파워업(노란 알약에 위쪽 화살표)과 하트. 둘레를 도는 반짝이 별로 적·총알과 구분한다

const SPARKLE = '#fff27a';
const POWER = { rim: '#b86e00', body: '#ffb224', light: '#ffe066', arrow: '#ffffff' };
const HEART = { rim: '#c9184a', body: '#ff4d6d', shine: '#ffc2cf' };

// 파워업: 진한 테두리의 둥근 알약, 밝은 위쪽 절반, 흰 위쪽 화살표
function drawPowerItem(ctx: DrawContext, x: number, y: number): void {
  'worklet';
  const half = ITEM_SIZE / 2;
  fillBox(ctx, { x: x - half - 1.5, y: y - half - 1.5, width: ITEM_SIZE + 3, height: ITEM_SIZE + 3 }, POWER.rim, 8);
  fillBox(ctx, { x: x - half, y: y - half, width: ITEM_SIZE, height: ITEM_SIZE }, POWER.body, 7);
  fillBox(ctx, { x: x - half + 2, y: y - half + 2, width: ITEM_SIZE - 4, height: half - 2 }, POWER.light, 5);
  fillPolygon(ctx, [[x, y - 8], [x + 7, y], [x + 2.5, y], [x + 2.5, y + 7], [x - 2.5, y + 7], [x - 2.5, y], [x - 7, y]], POWER.arrow);
}

// 하트: 진한 테두리 위에 하트, 반짝이는 점
function drawHeartItem(ctx: DrawContext, x: number, y: number): void {
  'worklet';
  for (const [color, grow] of [
    [HEART.rim, 1.5],
    [HEART.body, 0],
  ] as const) {
    fillCircle(ctx, { x: x - 5, y: y - 3, radius: 6.5 + grow }, color);
    fillCircle(ctx, { x: x + 5, y: y - 3, radius: 6.5 + grow }, color);
    fillPolygon(ctx, [[x - 11.5 - grow, y - 0.5], [x + 11.5 + grow, y - 0.5], [x, y + 11 + grow * 1.5]], color);
  }
  fillCircle(ctx, { x: x - 5.5, y: y - 5, radius: 2.3 }, HEART.shine);
}

// 둘레를 도는 작은 반짝이 별 두 개
function drawSparkles(ctx: DrawContext, x: number, y: number, time: number): void {
  'worklet';
  const radius = ITEM_SIZE / 2 + 6;
  for (let index = 0; index < 2; index += 1) {
    const angle = time * 2.5 + index * Math.PI;
    const sx = x + Math.cos(angle) * radius;
    const sy = y + Math.sin(angle) * radius;
    const size = 2.4 + Math.sin(time * 8 + index * 2) * 1.1;
    fillPolygon(ctx, [[sx, sy - size * 1.6], [sx + size * 0.5, sy], [sx, sy + size * 1.6], [sx - size * 0.5, sy]], SPARKLE);
    fillPolygon(ctx, [[sx - size * 1.6, sy], [sx, sy - size * 0.5], [sx + size * 1.6, sy], [sx, sy + size * 0.5]], SPARKLE);
  }
}

export function drawItems(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  for (const item of world.items) {
    drawSparkles(ctx, item.x, item.y, world.time);
    if (item.kind === 'power') drawPowerItem(ctx, item.x, item.y);
    else drawHeartItem(ctx, item.x, item.y);
  }
}
