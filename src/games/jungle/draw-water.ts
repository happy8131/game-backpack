import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { DRAW_BLEED, JUNGLE_WORLD_SIZE, WATER_SURFACE } from './physics';
import type { JungleWorld } from './world';

// 폭포 월드 물 (코드 그림, 19-3c3): 땅보다 먼저 물을 깔고(땅 틈으로 보인다), 통나무·물기둥, 악어거북의 물결

const WATER = '#3d9ad6';
const WATER_LIGHT = '#8fd0f5';
const LOG = '#8a5a2b';
const LOG_END = '#c99c62';
const SPOUT = '#bfe9ff';

export function drawWater(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  if (world.level.theme !== 'waterfall') return;
  const left = world.cameraX - 20;
  const width = JUNGLE_WORLD_SIZE.width + 80;
  fillBox(ctx, { x: left, y: WATER_SURFACE, width, height: JUNGLE_WORLD_SIZE.height - WATER_SURFACE + DRAW_BLEED }, WATER);
  // 물결 반짝임 (흘러간다)
  const offset = (world.time * 40) % 48;
  for (let x = left - offset; x < left + width; x += 48) {
    fillBox(ctx, { x, y: WATER_SURFACE + 2, width: 18, height: 3 }, WATER_LIGHT, 1.5);
    fillBox(ctx, { x: x + 24, y: WATER_SURFACE + 12, width: 12, height: 2 }, WATER_LIGHT, 1);
  }
}

// 통나무·물기둥 (땅보다 먼저 그려 강둑 밑으로 들어가 보이게)
export function drawFloats(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.floats.length; i++) {
    const item = world.floats[i];
    // 바위섬은 draw-mine.ts가 그린다
    if (item.kind === 'isle') continue;
    if (item.x < world.cameraX - 80 || item.x > world.cameraX + JUNGLE_WORLD_SIZE.width + 80) continue;
    const half = item.width / 2;
    if (item.kind === 'log') {
      fillBox(ctx, { x: item.x - half, y: item.top, width: item.width, height: 14 }, LOG, 7);
      fillCircle(ctx, { x: item.x - half + 6, y: item.top + 7, radius: 6 }, LOG_END);
      fillCircle(ctx, { x: item.x + half - 6, y: item.top + 7, radius: 6 }, LOG_END);
      fillBox(ctx, { x: item.x - half + 14, y: item.top + 4, width: item.width - 28, height: 2 }, '#6b4220');
      continue;
    }
    // 물기둥: 위가 넓은 물줄기
    if (item.top >= WATER_SURFACE) continue;
    const height = WATER_SURFACE - item.top + 6;
    ctx.paint.setAlphaf(0.85);
    fillBox(ctx, { x: item.x - half + 6, y: item.top, width: item.width - 12, height }, SPOUT, 6);
    ctx.paint.setAlphaf(1);
    fillBox(ctx, { x: item.x - half, y: item.top - 2, width: item.width, height: 8 }, '#ffffff', 4);
    const bob = Math.sin(world.time * 14 + item.x) * 2;
    fillCircle(ctx, { x: item.x - half + 4, y: item.top + bob, radius: 3 }, '#ffffff');
    fillCircle(ctx, { x: item.x + half - 4, y: item.top - bob, radius: 3 }, '#ffffff');
  }
}

export function drawWaves(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.waves.length; i++) {
    const wave = world.waves[i];
    ctx.paint.setAlphaf(Math.min(1, wave.life * 2));
    fillCircle(ctx, { x: wave.x, y: wave.y - 4, radius: 10 }, SPOUT);
    fillCircle(ctx, { x: wave.x - Math.sign(wave.vx) * 8, y: wave.y - 2, radius: 6 }, '#ffffff');
    ctx.paint.setAlphaf(1);
  }
}
