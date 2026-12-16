import { fillBox, type DrawContext } from '../action/drawing';
import { courseToScreenX, isPit } from './obstacles';
import { groundTopAt } from './ground';
import { RUNNER_WORLD_SIZE } from './physics';
import type { RunnerWorld } from './world';

// 구덩이 그리기: 땅을 끊고 어두운 구멍과 양쪽 흙 벽을 그린다 (땅 위에 덮어 그림)

const COLORS = {
  hole: '#2b1d12',
  holeDeep: '#140d08',
  wall: '#6b4a2b',
};

export function drawPits(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  const bottom = world.camera + RUNNER_WORLD_SIZE.height + 30;
  for (const obstacle of world.obstacles) {
    if (!isPit(obstacle)) continue;
    const x = courseToScreenX(world, obstacle.x);
    if (x > RUNNER_WORLD_SIZE.width || x + obstacle.width < 0) continue;
    const top = groundTopAt(world.ground, obstacle.x + obstacle.width / 2) ?? world.cameraBase;
    fillBox(ctx, { x, y: top, width: obstacle.width, height: bottom - top }, COLORS.hole);
    fillBox(ctx, { x: x + 8, y: top + 24, width: obstacle.width - 16, height: bottom - top - 24 }, COLORS.holeDeep);
    fillBox(ctx, { x, y: top, width: 5, height: bottom - top }, COLORS.wall);
    fillBox(ctx, { x: x + obstacle.width - 5, y: top, width: 5, height: bottom - top }, COLORS.wall);
  }
}
