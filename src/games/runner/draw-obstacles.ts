import type { Box } from '../action/collision';
import type { DrawContext } from '../action/drawing';
import type { Obstacle } from './course';
import { drawBar, drawBird } from './draw-air-obstacles';
import { drawBarrel, drawBoulder, drawCrate, drawPillar, drawSpikes, drawSpring } from './draw-ground-obstacles';
import { groundTopAt } from './ground';
import { drawFish } from './draw-water';
import { courseToScreenX, isPit } from './obstacles';
import { RUNNER_WORLD_SIZE } from './physics';
import type { RunnerWorld } from './world';

// 장애물 그리기 연결: 땅 위 장애물(draw-ground-obstacles.ts), 공중 장애물(draw-air-obstacles.ts).
// 구덩이는 땅을 그릴 때 함께 그린다(draw-pits.ts)

function drawOne(ctx: DrawContext, world: RunnerWorld, obstacle: Obstacle, box: Box): void {
  'worklet';
  switch (obstacle.kind) {
    case 'tall':
      drawPillar(ctx, box, obstacle.hit);
      return;
    case 'barrel':
      drawBarrel(ctx, box, obstacle.hit, obstacle.x);
      return;
    case 'spikes':
    case 'longSpikes':
      drawSpikes(ctx, box, obstacle.hit);
      return;
    case 'birdHigh':
    case 'birdLow':
      drawBird(ctx, box, obstacle.hit, world.time);
      return;
    case 'bar':
      drawBar(ctx, box, obstacle.hit);
      return;
    case 'spring':
      drawSpring(ctx, box, world.time);
      return;
    case 'fish':
      drawFish(ctx, box, obstacle.hit, obstacle.vy < 0, groundTopAt(world.ground, obstacle.x + obstacle.width / 2) ?? world.cameraBase);
      return;
    case 'boulder':
      drawBoulder(ctx, box, obstacle.hit, obstacle.x);
      return;
    default:
      drawCrate(ctx, box, obstacle.hit);
  }
}

export function drawObstacles(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  for (const obstacle of world.obstacles) {
    if (isPit(obstacle)) continue;
    const x = courseToScreenX(world, obstacle.x);
    // 화면 밖은 그리지 않는다
    if (x > RUNNER_WORLD_SIZE.width || x + obstacle.width < 0) continue;
    drawOne(ctx, world, obstacle, { x, y: obstacle.y, width: obstacle.width, height: obstacle.height });
  }
}
