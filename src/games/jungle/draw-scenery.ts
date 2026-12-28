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

// 폭포 배경 (19-3c3): 맑은 하늘, 멀리 바위 절벽과 흘러내리는 하얀 폭포, 물안개
const FALLS_SKY = '#cdeefc';
const CLIFF_FAR = '#9fb7a8';
const CLIFF_NEAR = '#7d9a86';
const FALL = '#f2fbff';

function drawCliffs(ctx: DrawContext, cameraX: number, time: number, rate: number, spacing: number, color: string, top: number): void {
  'worklet';
  const width = JUNGLE_WORLD_SIZE.width;
  const offset = (cameraX * rate) % spacing;
  const bottom = JUNGLE_WORLD_SIZE.height + DRAW_BLEED;
  for (let x = -offset - spacing; x < width + spacing; x += spacing) {
    fillBox(ctx, { x, y: top, width: spacing * 0.62, height: bottom - top }, color, 10);
    // 절벽 사이로 떨어지는 폭포 (아래로 흐르는 줄무늬)
    const fx = x + spacing * 0.66;
    const fw = spacing * 0.22;
    fillBox(ctx, { x: fx, y: top + 10, width: fw, height: bottom - top }, FALL);
    const flow = (time * 90) % 26;
    for (let y = top + 10 - 26 + flow; y < bottom; y += 26) {
      fillBox(ctx, { x: fx + fw * 0.2, y, width: 3, height: 12 }, '#cfe9f5');
      fillBox(ctx, { x: fx + fw * 0.65, y: y + 9, width: 3, height: 10 }, '#cfe9f5');
    }
    fillCircle(ctx, { x: fx + fw / 2, y: 206, radius: fw * 0.8 }, '#ffffff');
  }
}

// 눈 덮인 산 배경 (19-3c4): 연한 하늘, 눈 덮인 먼 산, 천천히 내리는 눈송이
const SNOW_SKY = '#dbe9f6';
const MOUNTAIN_FAR = '#b5c4d6';
const MOUNTAIN_NEAR = '#97a9bf';
const SNOW_CAP = '#f6fbff';

function drawMountains(ctx: DrawContext, cameraX: number, rate: number, spacing: number, color: string, peak: number): void {
  'worklet';
  const width = JUNGLE_WORLD_SIZE.width;
  const offset = (cameraX * rate) % spacing;
  const bottom = JUNGLE_WORLD_SIZE.height + DRAW_BLEED;
  for (let x = -offset - spacing; x < width + spacing; x += spacing) {
    const mid = x + spacing / 2;
    fillPolygon(ctx, [[x - spacing * 0.2, bottom], [mid, peak], [x + spacing * 1.2, bottom]], color);
    // 꼭대기 눈
    fillPolygon(ctx, [[mid - 26, peak + 34], [mid, peak], [mid + 26, peak + 34], [mid + 10, peak + 28], [mid, peak + 36], [mid - 12, peak + 28]], SNOW_CAP);
  }
}

function drawSnowfall(ctx: DrawContext, time: number): void {
  'worklet';
  const width = JUNGLE_WORLD_SIZE.width;
  const height = JUNGLE_WORLD_SIZE.height;
  for (let i = 0; i < 28; i++) {
    const x = ((i * 53 + Math.sin(time * 0.8 + i) * 14) % width + width) % width;
    const y = ((i * 37 + time * (24 + (i % 4) * 6)) % (height + 20)) - 10;
    fillCircle(ctx, { x, y, radius: 1.4 + (i % 3) * 0.6 }, '#ffffff');
  }
}

export function drawScenery(ctx: DrawContext, cameraX: number, theme: LevelTheme, time: number): void {
  'worklet';
  if (theme === 'snow') {
    fillBox(
      ctx,
      { x: -DRAW_BLEED, y: -DRAW_BLEED, width: JUNGLE_WORLD_SIZE.width + DRAW_BLEED * 2, height: JUNGLE_WORLD_SIZE.height + DRAW_BLEED * 2 },
      SNOW_SKY,
    );
    drawMountains(ctx, cameraX, 0.15, 240, MOUNTAIN_FAR, 30);
    drawMountains(ctx, cameraX, 0.4, 300, MOUNTAIN_NEAR, 80);
    drawSnowfall(ctx, time);
    return;
  }
  if (theme === 'cave') {
    drawCave(ctx, cameraX);
    return;
  }
  if (theme === 'waterfall') {
    fillBox(
      ctx,
      { x: -DRAW_BLEED, y: -DRAW_BLEED, width: JUNGLE_WORLD_SIZE.width + DRAW_BLEED * 2, height: JUNGLE_WORLD_SIZE.height + DRAW_BLEED * 2 },
      FALLS_SKY,
    );
    drawCliffs(ctx, cameraX, time, 0.2, 200, CLIFF_FAR, 40);
    drawCliffs(ctx, cameraX, time, 0.45, 260, CLIFF_NEAR, 90);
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
