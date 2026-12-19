import { fillBox, type DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import { groundTopAt } from './ground';
import { courseToScreenX } from './obstacles';
import { GROUND_Y, RUNNER_WORLD_SIZE } from './physics';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 중간 지점 깃발 (worklet, 2026-12-19): 지나간 깃발은 밝게, 아직이면 살짝 흐리게. 그림이 없으면 막대와 천
const FLAG_HEIGHT = 56;

export function drawCheckpoints(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  for (const checkpoint of world.checkpoints) {
    const x = courseToScreenX(world, checkpoint + 30);
    if (x < -40 || x > RUNNER_WORLD_SIZE.width + 40) continue;
    const ground = groundTopAt(world.ground, checkpoint + 30) ?? GROUND_Y;
    const passed = world.respawnAt >= checkpoint;
    const image = sprites.flag;
    if (image) {
      const w = (image.width() / image.height()) * FLAG_HEIGHT;
      drawSprite(ctx, image, x, ground - FLAG_HEIGHT / 2, w, FLAG_HEIGHT, { alpha: passed ? 1 : 0.6 });
      continue;
    }
    fillBox(ctx, { x: x - 2, y: ground - FLAG_HEIGHT, width: 4, height: FLAG_HEIGHT }, '#6b4a2b');
    fillBox(ctx, { x: x + 2, y: ground - FLAG_HEIGHT, width: 22, height: 14 }, passed ? '#30a46c' : '#9aa3b2', 2);
  }
}
