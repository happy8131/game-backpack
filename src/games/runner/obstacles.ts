import { boxesOverlap, shrinkBox, type Box } from '../action/collision';
import type { Obstacle } from './course';
import { hurt } from './damage';
import { groundTopAt } from './ground';
import {
  BAR_BOTTOM,
  BIRD_HIGH_BOTTOM,
  BIRD_LOW_BOTTOM,
  FISH_GRAVITY,
  GROUND_Y,
  HIT_INSET,
  MOVING_START_MARGIN,
  PLAYER_SIZE,
  PLAYER_X,
  ROLLING_KINDS,
  RUNNER_WORLD_SIZE,
  type ObstacleKind,
} from './physics';
import { getPlayerBox } from './player';
import type { RunnerEvent, RunnerWorld } from './world';

// 장애물 (worklet): 높이(위쪽 끝), 움직이는 장애물(통·새), 부딪힘·구덩이에 빠짐 처리

const HIT_COLORS = ['#ffffff', '#ffd23f', '#e5484d'] as const;

// 장애물 위쪽 끝 높이 (화면 좌표)
export function obstacleTop(kind: ObstacleKind, height: number): number {
  'worklet';
  switch (kind) {
    case 'birdHigh':
      return BIRD_HIGH_BOTTOM - height;
    case 'birdLow':
      return BIRD_LOW_BOTTOM - height;
    case 'bar':
      return BAR_BOTTOM - height;
    case 'fish':
      // 물속에서 기다린다 (튀어 오르면 moveFish가 높이를 바꾼다)
      return GROUND_Y + 40;
    default:
      return GROUND_Y - height;
  }
}

export function isPit(obstacle: Obstacle): boolean {
  'worklet';
  return obstacle.kind === 'pit' || obstacle.kind === 'bigPit';
}

// 코스 위 위치를 화면 가로 위치로 바꾼다 (달리는 사람은 PLAYER_X에 고정, 코스가 왼쪽으로 흐른다)
export function courseToScreenX(world: RunnerWorld, courseX: number): number {
  'worklet';
  return courseX - world.distance + PLAYER_X;
}

// 물고기: 달린 거리가 trigger에 닿으면 물에서 튀어 올랐다가 다시 물로 떨어진다
function moveFish(world: RunnerWorld, obstacle: Obstacle, dt: number): void {
  'worklet';
  if (!obstacle.moving) {
    if (world.distance < obstacle.trigger) return;
    obstacle.moving = true;
    obstacle.vy = -obstacle.launch;
  }
  obstacle.vy += FISH_GRAVITY * dt;
  obstacle.y += obstacle.vy * dt;
}

// 통·돌덩이·새는 화면 오른쪽 끝 가까이 오면 달리는 사람 쪽으로 다가온다. 물고기는 튀어 오른다
export function moveObstacles(world: RunnerWorld, dt: number): void {
  'worklet';
  const startX = RUNNER_WORLD_SIZE.width + MOVING_START_MARGIN;
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'fish') {
      moveFish(world, obstacle, dt);
      continue;
    }
    if (obstacle.speed === 0) continue;
    if (!obstacle.moving && courseToScreenX(world, obstacle.x) <= startX) obstacle.moving = true;
    if (!obstacle.moving) continue;
    obstacle.x -= obstacle.speed * dt;
    // 통·돌덩이는 땅 높낮이를 따라 굴러간다 (틈 위에서는 높이 그대로)
    if (ROLLING_KINDS.includes(obstacle.kind)) {
      const top = groundTopAt(world.ground, obstacle.x + obstacle.width / 2);
      if (top !== null) obstacle.y = top - obstacle.height;
    }
  }
}

// 부딪혔는지 확인하고 하트를 줄인다 (부딪힌 장애물은 다시 다치게 하지 않음). 구덩이·물에 빠짐은 player.ts
export function checkObstacles(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const playerBox = shrinkBox(getPlayerBox(world), HIT_INSET);
  for (const obstacle of world.obstacles) {
    if (obstacle.hit) continue;
    const x = courseToScreenX(world, obstacle.x);
    // 달리는 사람 근처의 장애물만 본다
    if (x > PLAYER_X + PLAYER_SIZE.width || x + obstacle.width < PLAYER_X) continue;
    // 구덩이(빠짐은 player.ts)와 스프링은 부딪히지 않는다
    if (isPit(obstacle) || obstacle.kind === 'spring') continue;
    if (world.invincible > 0) continue;
    const box: Box = shrinkBox({ x, y: obstacle.y, width: obstacle.width, height: obstacle.height }, HIT_INSET);
    if (!boxesOverlap(playerBox, box)) continue;
    obstacle.hit = true;
    hurt(world, events, PLAYER_X + PLAYER_SIZE.width, world.player.y - PLAYER_SIZE.height / 2, HIT_COLORS);
    return;
  }
}
