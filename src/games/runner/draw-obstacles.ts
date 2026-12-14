import { fillBox, type DrawContext } from '../action/drawing';
import type { Box } from '../action/collision';
import { GROUND_Y, RUNNER_WORLD_SIZE } from './physics';
import { courseToScreenX } from './step';
import type { RunnerWorld } from './world';

// 장애물 그리기: 나무 상자(상자·넓은 상자), 줄무늬 기둥(높은 기둥)

const COLORS = {
  wood: '#c8893f',
  woodDark: '#8b5a2b',
  woodHit: '#d9b48a',
  pillar: '#e5484d',
  pillarStripe: '#ffffff',
  pillarHit: '#f2a5a7',
};

// 나무 상자: 테두리와 가운데 가로대
function drawCrate(ctx: DrawContext, box: Box, hit: boolean): void {
  'worklet';
  fillBox(ctx, box, COLORS.woodDark, 3);
  const inner = { x: box.x + 3, y: box.y + 3, width: box.width - 6, height: box.height - 6 };
  fillBox(ctx, inner, hit ? COLORS.woodHit : COLORS.wood, 2);
  fillBox(ctx, { x: inner.x, y: box.y + box.height / 2 - 2, width: inner.width, height: 4 }, COLORS.woodDark);
}

// 줄무늬 기둥
function drawPillar(ctx: DrawContext, box: Box, hit: boolean): void {
  'worklet';
  fillBox(ctx, box, hit ? COLORS.pillarHit : COLORS.pillar, 4);
  for (let y = box.y + 12; y < box.y + box.height - 8; y += 26) {
    fillBox(ctx, { x: box.x + 3, y, width: box.width - 6, height: 9 }, COLORS.pillarStripe);
  }
}

export function drawObstacles(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  for (const obstacle of world.obstacles) {
    const x = courseToScreenX(world, obstacle.x);
    // 화면 밖은 그리지 않는다
    if (x > RUNNER_WORLD_SIZE.width || x + obstacle.width < 0) continue;
    const box = { x, y: GROUND_Y - obstacle.height, width: obstacle.width, height: obstacle.height };
    if (obstacle.kind === 'tall') drawPillar(ctx, box, obstacle.hit);
    else drawCrate(ctx, box, obstacle.hit);
  }
}
