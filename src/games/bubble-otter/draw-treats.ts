import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { TREAT_BLINK_SECONDS, TREAT_LIFE_SECONDS, TREAT_SIZE } from './physics';
import { drawTreatSprite } from './draw-sprites';
import { TREAT_SPRITES, type BubbleSprites } from './sprites';
import type { Treat } from './treats';

// 간식 그리기 (worklet): 꽃게 → 조개, 해파리 → 복숭아, 복어 → 딸기, 돌진 물고기 → 수박, 갈매기 → 생선. 사라지기 직전에는 깜빡인다
const SHELL = '#ffd6c9';
const SHELL_LINE = '#e89c86';
const PEACH = '#ffb38a';
const PEACH_BLUSH = '#ff8a7a';
const LEAF = '#4caf50';

function drawShell(ctx: DrawContext, x: number, bottom: number): void {
  'worklet';
  const top = bottom - TREAT_SIZE;
  fillPolygon(
    ctx,
    [
      [x - 7, bottom - 2],
      [x, top],
      [x + 7, bottom - 2],
    ],
    SHELL
  );
  fillCircle(ctx, { x, y: bottom - 5, radius: 6.5 }, SHELL);
  for (let line = -1; line <= 1; line += 1) {
    fillBox(ctx, { x: x + line * 3 - 0.5, y: top + 3, width: 1, height: TREAT_SIZE - 4 }, SHELL_LINE);
  }
  fillBox(ctx, { x: x - 3, y: bottom - 2, width: 6, height: 2 }, SHELL_LINE, 1);
}

function drawPeach(ctx: DrawContext, x: number, bottom: number): void {
  'worklet';
  const cy = bottom - TREAT_SIZE / 2;
  fillCircle(ctx, { x, y: cy, radius: 6.5 }, PEACH);
  fillCircle(ctx, { x: x + 2, y: cy + 1, radius: 3.5 }, PEACH_BLUSH);
  fillPolygon(
    ctx,
    [
      [x, cy - 6],
      [x + 6, cy - 10],
      [x + 3, cy - 5],
    ],
    LEAF
  );
}

// 딸기 (복어)
function drawStrawberry(ctx: DrawContext, x: number, bottom: number): void {
  'worklet';
  const cy = bottom - TREAT_SIZE / 2;
  fillPolygon(
    ctx,
    [
      [x - 6.5, cy - 3],
      [x + 6.5, cy - 3],
      [x, bottom],
    ],
    '#e63946'
  );
  fillCircle(ctx, { x, y: cy - 2, radius: 6.5 }, '#e63946');
  fillCircle(ctx, { x: x - 2.5, y: cy, radius: 0.9 }, '#ffe08a');
  fillCircle(ctx, { x: x + 2.5, y: cy - 1, radius: 0.9 }, '#ffe08a');
  fillCircle(ctx, { x, y: cy + 2.5, radius: 0.9 }, '#ffe08a');
  fillBox(ctx, { x: x - 4, y: cy - 9, width: 8, height: 3 }, LEAF, 1.5);
}

// 수박 조각 (돌진 물고기)
function drawWatermelon(ctx: DrawContext, x: number, bottom: number): void {
  'worklet';
  fillPolygon(
    ctx,
    [
      [x - 8, bottom - TREAT_SIZE],
      [x + 8, bottom - TREAT_SIZE],
      [x, bottom],
    ],
    '#2d9c4a'
  );
  fillPolygon(
    ctx,
    [
      [x - 6.5, bottom - TREAT_SIZE],
      [x + 6.5, bottom - TREAT_SIZE],
      [x, bottom - 2],
    ],
    '#ff5c6c'
  );
  fillCircle(ctx, { x: x - 2, y: bottom - TREAT_SIZE + 3, radius: 0.9 }, '#2b2b2b');
  fillCircle(ctx, { x: x + 2, y: bottom - TREAT_SIZE + 4, radius: 0.9 }, '#2b2b2b');
}

// 생선 (갈매기)
function drawFish(ctx: DrawContext, x: number, bottom: number): void {
  'worklet';
  const cy = bottom - TREAT_SIZE / 2;
  fillPolygon(
    ctx,
    [
      [x - 4, cy],
      [x - 9, cy - 5],
      [x - 9, cy + 5],
    ],
    '#8fb3cc'
  );
  fillBox(ctx, { x: x - 6, y: cy - 4, width: 13, height: 8 }, '#a9c8dd', 4);
  fillCircle(ctx, { x: x + 4, y: cy - 1, radius: 1.2 }, '#1f1a17');
}

export function drawTreats(ctx: DrawContext, treats: readonly Treat[], sprites: BubbleSprites): void {
  'worklet';
  for (const treat of treats) {
    const left = TREAT_LIFE_SECONDS - treat.age;
    if (left < TREAT_BLINK_SECONDS && Math.sin(treat.age * 22) > 0.2) continue;
    const image = sprites[TREAT_SPRITES[treat.kind]];
    if (image) {
      drawTreatSprite(ctx, image, treat.x, treat.y);
      continue;
    }
    if (treat.kind === 'crab') drawShell(ctx, treat.x, treat.y);
    else if (treat.kind === 'jelly') drawPeach(ctx, treat.x, treat.y);
    else if (treat.kind === 'puffer') drawStrawberry(ctx, treat.x, treat.y);
    else if (treat.kind === 'dart') drawWatermelon(ctx, treat.x, treat.y);
    else drawFish(ctx, treat.x, treat.y);
  }
}
