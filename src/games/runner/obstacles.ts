import { boxesOverlap, shrinkBox, type Box } from '../action/collision';
import type { Obstacle } from './course';
import { knockDown } from './damage';
import { spawnBurst } from '../action/particles';
import { groundTopAt } from './ground';
import {
  MOB_KINDS,
  OBSTACLE_ENERGY_COST,
  SMASH_POINTS,
  STUMBLE_SECONDS,
  BAR_BOTTOM,
  BIRD_HIGH_BOTTOM,
  BIRD_LOW_BOTTOM,
  FISH_GRAVITY,
  GROUND_Y,
  HIT_INSET,
  MOVING_START_MARGIN,
  PLAYER_SIZE,
  ROLLING_KINDS,
  RUNNER_WORLD_SIZE,
  type ObstacleKind,
} from './physics';
import { getPlayerBox, playerScreenX } from './player';
import { addScorePopup } from './score-popups';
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

// 코스 위 위치를 화면 가로 위치로 바꾼다 (화면 왼쪽 끝 = world.scroll, 앞으로만 따라간다)
export function courseToScreenX(world: RunnerWorld, courseX: number): number {
  'worklet';
  return courseX - world.scroll;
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
// 새가 땅 높이를 따라가는 빠르기 (1초에 남은 차이의 몇 배)
const BIRD_FOLLOW = 8;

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
    } else if (obstacle.kind === 'birdHigh' || obstacle.kind === 'birdLow') {
      // 새도 땅 위 같은 높이를 지키며 난다 (2026-12-20 버그: 높은 땅 위로 오면 머리 높이로 내려와
      // 가만히 서 있어도 부딪혔다). 땅이 높아지면 부드럽게 따라 오르내리고, 틈 위에서는 그대로
      const top = groundTopAt(world.ground, obstacle.x + obstacle.width / 2);
      if (top !== null) {
        const target = top + obstacleTop(obstacle.kind, obstacle.height) - GROUND_Y;
        obstacle.y += (target - obstacle.y) * Math.min(1, dt * BIRD_FOLLOW);
      }
    }
  }
}

const SHOES_SMASH_COLORS = ['#ffe14d', '#ffffff', '#a0743f'] as const;

// 장애물에 부딪힘 (떨어지는 돌도 같음): 쓰러지지 않고 에너지가 확 닳으며 휘청인다. 에너지가 바닥나면 쓰러짐.
// x는 화면 가로, y는 화면 높이 (조각이 튀는 자리)
export function bumpObstacle(world: RunnerWorld, events: RunnerEvent[], x: number, y: number): void {
  'worklet';
  world.energy = Math.max(0, world.energy - OBSTACLE_ENERGY_COST);
  world.energyHitTime = world.time;
  world.stumble = STUMBLE_SECONDS;
  world.shake = Math.max(world.shake, 0.2);
  spawnBurst(world.particles, { x, y, count: 8, colors: HIT_COLORS, speed: 180, upward: true, size: 4, life: 0.4, gravity: true });
  if (world.energy <= 0) {
    knockDown(world, events, 'energy', x, y, HIT_COLORS);
    return;
  }
  events.push({ type: 'stumble' });
}

// 부딪혔는지 확인한다: 한 대 맞으면 쓰러짐 (damage.ts). 구덩이·물에 빠짐은 player.ts
export function checkObstacles(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const playerBox = shrinkBox(getPlayerBox(world), HIT_INSET);
  const playerX = playerScreenX(world);
  for (let i = world.obstacles.length - 1; i >= 0; i -= 1) {
    const obstacle = world.obstacles[i];
    if (obstacle.hit) continue;
    const x = courseToScreenX(world, obstacle.x);
    // 달리는 사람 근처의 장애물만 본다
    if (x > playerBox.x + playerBox.width || x + obstacle.width < playerBox.x) continue;
    // 구덩이(빠짐은 player.ts)와 스프링은 부딪히지 않는다
    if (isPit(obstacle) || obstacle.kind === 'spring') continue;
    if (world.invincible > 0 && world.shoes <= 0) continue;
    const box: Box = shrinkBox({ x, y: obstacle.y, width: obstacle.width, height: obstacle.height }, HIT_INSET);
    if (!boxesOverlap(playerBox, box)) continue;
    // 번개 운동화: 닿는 장애물을 부수고 그대로 나아간다
    if (world.shoes > 0) {
      world.obstacles.splice(i, 1);
      world.score += SMASH_POINTS;
      addScorePopup(world, obstacle.x + obstacle.width / 2, obstacle.y - 8, SMASH_POINTS);
      world.shake = Math.max(world.shake, 0.12);
      spawnBurst(world.particles, {
        x: x + obstacle.width / 2, y: obstacle.y + obstacle.height / 2, count: 16, colors: SHOES_SMASH_COLORS,
        speed: 280, upward: true, size: 5, life: 0.45, gravity: true,
      });
      events.push({ type: 'smash', score: world.score });
      continue;
    }
    obstacle.hit = true;
    const hitX = playerX + PLAYER_SIZE.width;
    const hitY = world.player.y - PLAYER_SIZE.height / 2;
    // 몹에 닿거나 자전거를 탄 채 부딪히면 knockDown (자전거는 날아가고 잠깐 무적)
    if (world.bike || (MOB_KINDS as readonly string[]).includes(obstacle.kind)) {
      knockDown(world, events, 'hit', hitX, hitY, HIT_COLORS);
      return;
    }
    bumpObstacle(world, events, hitX, hitY);
    return;
  }
}
