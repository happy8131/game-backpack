import type { SkImage } from '@shopify/react-native-skia';

import { fillBackground, fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { BUBBLE_WORLD_SIZE } from './physics';
import { drawBackgroundSprite } from './draw-sprites';
import type { BubbleTheme } from './themes';

// 구간별 배경 (worklet): 해변·동굴·산호초·폭풍 바다
const { width, height } = BUBBLE_WORLD_SIZE;

// 해변: 하늘, 해, 먼 바다 띠와 물결
function drawBeach(ctx: DrawContext, time: number): void {
  'worklet';
  fillBackground(ctx, width, height, '#8fd3f4');
  fillBox(ctx, { x: 0, y: height * 0.35, width, height: height * 0.3 }, '#c4ecfb');
  fillCircle(ctx, { x: width * 0.78, y: height * 0.16, radius: 30 }, '#ffe08a');
  const seaTop = height * 0.62;
  fillBox(ctx, { x: 0, y: seaTop, width, height: height - seaTop }, '#4aa8d8');
  fillBox(ctx, { x: 0, y: seaTop + 60, width, height: height - seaTop - 60 }, '#3a8fc0');
  for (let index = 0; index < 7; index += 1) {
    const x = ((index * 61 + time * 12) % (width + 40)) - 20;
    fillBox(ctx, { x, y: seaTop + 14 + (index % 3) * 16, width: 22, height: 3 }, '#e8f7ff', 1.5);
  }
}

// 동굴: 어두운 바위 벽, 위에 매달린 종유석, 은은하게 빛나는 수정
function drawCave(ctx: DrawContext, time: number): void {
  'worklet';
  fillBackground(ctx, width, height, '#2b2f3a');
  fillBox(ctx, { x: 0, y: height * 0.5, width, height: height * 0.5 }, '#252833');
  for (let index = 0; index < 9; index += 1) {
    const x = 20 + index * 40 + (index % 2) * 9;
    const length = 26 + ((index * 17) % 30);
    fillPolygon(
      ctx,
      [
        [x - 9, 24],
        [x + 9, 24],
        [x, 24 + length],
      ],
      '#3a3f4d'
    );
  }
  for (let index = 0; index < 6; index += 1) {
    const glow = 0.5 + 0.5 * Math.sin(time * 1.6 + index * 1.3);
    const x = 40 + index * 56;
    const y = 150 + ((index * 83) % 300);
    fillCircle(ctx, { x, y, radius: 9 + glow * 3 }, 'rgba(120, 220, 255, 0.10)');
    fillPolygon(
      ctx,
      [
        [x, y - 7],
        [x + 4, y],
        [x, y + 7],
        [x - 4, y],
      ],
      'rgba(140, 230, 255, 0.55)'
    );
  }
}

// 산호초: 물속 파랑, 위에서 비치는 빛줄기, 바닥의 산호, 떠오르는 작은 거품
function drawCoral(ctx: DrawContext, time: number): void {
  'worklet';
  fillBackground(ctx, width, height, '#1f7fb4');
  fillBox(ctx, { x: 0, y: height * 0.45, width, height: height * 0.55 }, '#18699a');
  for (let index = 0; index < 4; index += 1) {
    const x = 40 + index * 90 + Math.sin(time * 0.4 + index) * 10;
    fillPolygon(
      ctx,
      [
        [x, 24],
        [x + 26, 24],
        [x + 70, height * 0.7],
        [x + 30, height * 0.7],
      ],
      'rgba(255, 255, 255, 0.05)'
    );
  }
  const colors = ['#ff8fab', '#ffb86b', '#c38fff'];
  for (let index = 0; index < 6; index += 1) {
    const x = 30 + index * 60;
    const base = height - 24;
    const color = colors[index % 3];
    fillBox(ctx, { x: x - 3, y: base - 40, width: 6, height: 40 }, color, 3);
    fillBox(ctx, { x: x - 14, y: base - 28, width: 6, height: 22 }, color, 3);
    fillBox(ctx, { x: x + 8, y: base - 34, width: 6, height: 26 }, color, 3);
  }
  for (let index = 0; index < 10; index += 1) {
    const x = (index * 37) % width;
    const y = height - ((time * 30 + index * 53) % height);
    fillCircle(ctx, { x: x + Math.sin(time * 2 + index) * 4, y, radius: 2 + (index % 3) }, 'rgba(220, 245, 255, 0.35)');
  }
}

// 폭풍 비 줄기 (도형 배경과 그림 배경 위에 함께 쓴다)
function drawRain(ctx: DrawContext, time: number): void {
  'worklet';
  for (let index = 0; index < 26; index += 1) {
    const x = ((index * 29 + time * 160) % (width + 60)) - 30;
    const y = (index * 71 + time * 420) % height;
    fillPolygon(
      ctx,
      [
        [x, y],
        [x + 1.5, y],
        [x - 5.5, y + 14],
        [x - 7, y + 14],
      ],
      'rgba(200, 215, 235, 0.45)'
    );
  }
}

// 폭풍 바다: 먹구름 하늘, 비스듬한 빗줄기, 가끔 번쩍이는 번개, 거친 물결
function drawStorm(ctx: DrawContext, time: number): void {
  'worklet';
  fillBackground(ctx, width, height, '#3d4654');
  // 번개: 약 6초마다 짧게 하늘이 밝아진다
  const flashPhase = time % 6.2;
  if (flashPhase < 0.12 || (flashPhase > 0.2 && flashPhase < 0.26)) {
    fillBackground(ctx, width, height, '#8d97a8');
  }
  for (let index = 0; index < 5; index += 1) {
    const x = ((index * 97 + time * 8) % (width + 120)) - 60;
    fillCircle(ctx, { x, y: 50 + (index % 2) * 18, radius: 34 }, '#2f3743');
  }
  const seaTop = height * 0.66;
  fillBox(ctx, { x: 0, y: seaTop, width, height: height - seaTop }, '#24384f');
  for (let index = 0; index < 8; index += 1) {
    const x = ((index * 53 - time * 30) % (width + 40) + width + 40) % (width + 40) - 20;
    const lift = Math.sin(time * 2 + index) * 4;
    fillPolygon(
      ctx,
      [
        [x - 16, seaTop + 18 + lift],
        [x, seaTop + 6 + lift],
        [x + 16, seaTop + 18 + lift],
      ],
      '#5b7590'
    );
  }
  drawRain(ctx, time);
}

// 배경 그림이 있으면 그림으로 (폭풍은 그 위에 번개 번쩍임과 비), 없으면 도형으로
export function drawBackground(ctx: DrawContext, theme: BubbleTheme, time: number, image: SkImage | null): void {
  'worklet';
  if (image) {
    drawBackgroundSprite(ctx, image);
    if (theme === 'storm') {
      const flashPhase = time % 6.2;
      if (flashPhase < 0.12 || (flashPhase > 0.2 && flashPhase < 0.26)) {
        fillBackground(ctx, width, height, 'rgba(220, 230, 255, 0.35)');
      }
      drawRain(ctx, time);
    }
    return;
  }
  if (theme === 'cave') drawCave(ctx, time);
  else if (theme === 'coral') drawCoral(ctx, time);
  else if (theme === 'storm') drawStorm(ctx, time);
  else drawBeach(ctx, time);
}
