import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import type { LevelTheme } from './level';
import { DRAW_BLEED, JUNGLE_WORLD_SIZE } from './physics';

// 정글 배경 (코드 그림, 19-3d에서 그림으로 바꿈): 밝은 하늘, 멀리 나무줄기와 잎 덩어리 (천천히 따라 움직임)

const SKY = '#bfe8a8';
const FAR_TRUNK = '#7fae6a';
const FAR_LEAF = '#8cc46f';
const NEAR_TRUNK = '#5b7d3a';
const NEAR_LEAF = '#4f9a3c';

function drawLayer(ctx: DrawContext, cameraX: number, rate: number, spacing: number, trunk: string, leaf: string, top: number): void {
  'worklet';
  const width = JUNGLE_WORLD_SIZE.width;
  const offset = (cameraX * rate) % spacing;
  for (let x = -offset - spacing; x < width + spacing; x += spacing) {
    fillBox(ctx, { x: x + spacing * 0.4, y: top + 30, width: 12, height: JUNGLE_WORLD_SIZE.height + DRAW_BLEED }, trunk);
    fillCircle(ctx, { x: x + spacing * 0.4 + 6, y: top + 20, radius: 34 }, leaf);
    fillCircle(ctx, { x: x + spacing * 0.4 - 22, y: top + 38, radius: 24 }, leaf);
    fillCircle(ctx, { x: x + spacing * 0.4 + 34, y: top + 40, radius: 22 }, leaf);
  }
}

// 동굴 배경 (19-3c2): 어두운 바위벽, 위에서 늘어진 종유석, 반짝이는 광석
const CAVE_BACK = '#2b2530';
const CAVE_FAR = '#3a3240';
const CAVE_NEAR = '#4a4150';
const CRYSTAL = '#7fd4ff';

function drawCaveLayer(ctx: DrawContext, cameraX: number, rate: number, spacing: number, color: string, length: number): void {
  'worklet';
  const width = JUNGLE_WORLD_SIZE.width;
  const offset = (cameraX * rate) % spacing;
  for (let x = -offset - spacing; x < width + spacing; x += spacing) {
    const top = -DRAW_BLEED;
    fillPolygon(ctx, [[x, top], [x + spacing * 0.5, top], [x + spacing * 0.28, length]], color);
    fillPolygon(ctx, [[x + spacing * 0.55, top], [x + spacing * 0.85, top], [x + spacing * 0.7, length * 0.6]], color);
  }
}

function drawCave(ctx: DrawContext, cameraX: number): void {
  'worklet';
  fillBox(
    ctx,
    { x: -DRAW_BLEED, y: -DRAW_BLEED, width: JUNGLE_WORLD_SIZE.width + DRAW_BLEED * 2, height: JUNGLE_WORLD_SIZE.height + DRAW_BLEED * 2 },
    CAVE_BACK,
  );
  drawCaveLayer(ctx, cameraX, 0.2, 130, CAVE_FAR, 60);
  // 반짝이는 광석
  const spacing = 170;
  const offset = (cameraX * 0.3) % spacing;
  for (let x = -offset; x < JUNGLE_WORLD_SIZE.width + spacing; x += spacing) {
    fillPolygon(ctx, [[x + 40, 130], [x + 46, 118], [x + 52, 130], [x + 46, 136]], CRYSTAL);
  }
  drawCaveLayer(ctx, cameraX, 0.45, 210, CAVE_NEAR, 40);
}

export function drawScenery(ctx: DrawContext, cameraX: number, theme: LevelTheme): void {
  'worklet';
  if (theme === 'cave') {
    drawCave(ctx, cameraX);
    return;
  }
  // 세로 화면이라 세계 밖(위·아래·옆)까지 하늘로 칠한다
  fillBox(
    ctx,
    { x: -DRAW_BLEED, y: -DRAW_BLEED, width: JUNGLE_WORLD_SIZE.width + DRAW_BLEED * 2, height: JUNGLE_WORLD_SIZE.height + DRAW_BLEED * 2 },
    SKY,
  );
  drawLayer(ctx, cameraX, 0.2, 150, FAR_TRUNK, FAR_LEAF, 20);
  drawLayer(ctx, cameraX, 0.45, 220, NEAR_TRUNK, NEAR_LEAF, 50);
}
