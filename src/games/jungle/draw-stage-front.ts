import type { DrawContext } from '../action/drawing';
import { DOT, drawCell } from './dots';
import { JUNGLE_WORLD_SIZE } from './physics';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 호박빛 동굴 소품 (worklet, 2027-01-01): 박쥐가 매달리는 긴 종유석, 화면 앞을 빠르게 지나가는 어두운 돌기둥

const SPIKE_W = 40;
const SPIKE_H = 700;
const PILLAR_W = 56;
const PILLAR_H = 700;
// 앞 기둥은 코스보다 이만큼 빠르게 지나간다
const FRONT_RATE = 1.35;

export function drawBatSpikes(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.roost || enemy.baseX < world.cameraX - 30 || enemy.baseX > world.cameraX + JUNGLE_WORLD_SIZE.width + 30) continue;
    drawCell(ctx, sprites['amber-spike'], 0, 0, SPIKE_W, SPIKE_H, enemy.baseX - SPIKE_W / 2 / DOT, enemy.baseY + 6 - SPIKE_H / DOT);
  }
  ctx.paint.setAntiAlias(true);
}

export function drawFrontPillars(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const pillars = world.level.frontPillars;
  const middle = world.cameraX + JUNGLE_WORLD_SIZE.width / 2;
  const tall = PILLAR_H / DOT;
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < pillars.length; i++) {
    const x = middle + (pillars[i] - middle) * FRONT_RATE;
    if (Math.abs(x - middle) > JUNGLE_WORLD_SIZE.width / 2 + 40) continue;
    for (let y = world.cameraY - tall; y < world.cameraY + JUNGLE_WORLD_SIZE.height + 300; y += tall) {
      drawCell(ctx, sprites['amber-pillar'], 0, 0, PILLAR_W, PILLAR_H, x - PILLAR_W / 2 / DOT, y);
    }
  }
  ctx.paint.setAntiAlias(true);
}
