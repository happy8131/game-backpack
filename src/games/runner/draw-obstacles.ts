import type { SkImage } from '@shopify/react-native-skia';

import type { Box } from '../action/collision';
import type { DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import type { Obstacle } from './course';
import { drawBar, drawBird } from './draw-air-obstacles';
import { drawBarrel, drawBoulder, drawCrate, drawPillar, drawSpikes, drawSpring } from './draw-ground-obstacles';
import { groundTopAt } from './ground';
import { drawFish } from './draw-water';
import { courseToScreenX, isPit } from './obstacles';
import { RUNNER_WORLD_SIZE } from './physics';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 장애물 그리기 연결: 땅 위 장애물(draw-ground-obstacles.ts), 공중 장애물(draw-air-obstacles.ts).
// 구덩이는 땅을 그릴 때 함께 그린다(draw-pits.ts)

// 그림을 옆으로 이어 붙여 넓은 장애물(넓은 상자·가시 바닥)을 그린다. 바닥을 상자 바닥에 맞춘다
function drawRow(ctx: DrawContext, image: SkImage, box: Box, height: number, hit: boolean): void {
  'worklet';
  const tile = (image.width() / image.height()) * height;
  const count = Math.max(1, Math.round(box.width / tile));
  const width = box.width / count;
  for (let i = 0; i < count; i++) {
    const cx = box.x + width * (i + 0.5);
    const cy = box.y + box.height - height / 2;
    drawSprite(ctx, image, cx, cy, width + 0.5, height, hit ? { tint: '#ff5a5a', tintAlpha: 0.35 } : {});
  }
}

// 장애물 그림 (2026-12-20): 상자·바위·새·스프링·통·가시. 없으면 false (도형으로 그림)
function drawImage(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites, obstacle: Obstacle, box: Box): boolean {
  'worklet';
  const hitTint = obstacle.hit ? { tint: '#ff5a5a', tintAlpha: 0.35 } : {};
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  switch (obstacle.kind) {
    case 'crate':
    case 'wide': {
      const image = sprites['obstacle-crate'];
      if (image === null) return false;
      drawRow(ctx, image, box, box.height, obstacle.hit);
      return true;
    }
    case 'spikes':
    case 'longSpikes': {
      const image = sprites['obstacle-spikes'];
      if (image === null) return false;
      drawRow(ctx, image, box, box.height * 1.3, obstacle.hit);
      return true;
    }
    case 'boulder':
    case 'barrel': {
      // 굴러오며 돈다 (왼쪽으로 구르니 시계 반대 방향)
      const image = obstacle.kind === 'boulder' ? sprites['obstacle-boulder'] : sprites['obstacle-barrel'];
      if (image === null) return false;
      const size = box.width * 1.08;
      drawSprite(ctx, image, cx, cy, size, size, { rotation: obstacle.x / (box.width / 2), ...hitTint });
      return true;
    }
    case 'birdHigh':
    case 'birdLow': {
      // 그림이 이미 왼쪽(사람 쪽)을 보고 있어 뒤집지 않는다 (2026-12-20 반대로 날던 것 고침). 날갯짓으로 세로가 출렁
      const image = sprites['obstacle-bird'];
      if (image === null) return false;
      const flap = 0.8 + Math.abs(Math.sin(world.time * 12)) * 0.3;
      const w = box.width * 1.35;
      const h = (image.height() / image.width()) * w * flap;
      drawSprite(ctx, image, cx, cy, w, h, hitTint);
      return true;
    }
    case 'spring': {
      // 스프링: 바닥에 붙여 살짝 눌렸다 펴짐
      const image = sprites['obstacle-spring'];
      if (image === null) return false;
      const w = box.width * 1.3;
      const h = (image.height() / image.width()) * w * (1 + Math.sin(world.time * 6) * 0.06);
      drawSprite(ctx, image, cx, box.y + box.height - h / 2, w, h);
      return true;
    }
    default:
      return false;
  }
}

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

export function drawObstacles(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  for (const obstacle of world.obstacles) {
    if (isPit(obstacle)) continue;
    const x = courseToScreenX(world, obstacle.x);
    // 화면 밖은 그리지 않는다
    if (x > RUNNER_WORLD_SIZE.width || x + obstacle.width < 0) continue;
    const box = { x, y: obstacle.y, width: obstacle.width, height: obstacle.height };
    if (!drawImage(ctx, world, sprites, obstacle, box)) drawOne(ctx, world, obstacle, box);
  }
}
