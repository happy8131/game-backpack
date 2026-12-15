import { boxesOverlap, shrinkBox, type Box } from '../action/collision';
import { spawnBurst, spawnConfetti, updateParticles } from '../action/particles';
import type { TouchInput } from '../action/touch-input';
import {
  DOUBLE_JUMP_SPEED,
  GRAVITY,
  GROUND_Y,
  HIT_INSET,
  INVINCIBLE_SECONDS,
  JUMP_SPEED,
  PLAYER_SIZE,
  PLAYER_X,
  RUNNER_WORLD_SIZE,
  SHAKE_SECONDS,
} from './physics';
import type { RunnerEvent, RunnerWorld } from './world';

const DUST_COLORS = ['#a0743f', '#c49a6c', '#8b5a2b'] as const;
const HIT_COLORS = ['#ffffff', '#ffd23f', '#e5484d'] as const;
const CONFETTI_COLORS = ['#e5484d', '#ffd23f', '#3c87f7', '#30a46c', '#f76b15', '#8e4ec6'] as const;

// 달리는 사람의 판정 상자 (화면 좌표)
export function getPlayerBox(world: RunnerWorld): Box {
  'worklet';
  return {
    x: PLAYER_X,
    y: world.player.y - PLAYER_SIZE.height,
    width: PLAYER_SIZE.width,
    height: PLAYER_SIZE.height,
  };
}

// 코스 위 위치를 화면 가로 위치로 바꾼다 (달리는 사람은 PLAYER_X에 고정, 코스가 왼쪽으로 흐른다)
export function courseToScreenX(world: RunnerWorld, courseX: number): number {
  'worklet';
  return courseX - world.distance + PLAYER_X;
}

// 누르면 점프, 공중에서 한 번 더 누르면 2단 점프
function tryJump(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const { player } = world;
  if (player.jumpsUsed === 0) {
    player.vy = -JUMP_SPEED;
    player.jumpsUsed = 1;
    events.push({ type: 'jump' });
  } else if (player.jumpsUsed === 1) {
    player.vy = -DOUBLE_JUMP_SPEED;
    player.jumpsUsed = 2;
    events.push({ type: 'doubleJump' });
    spawnBurst(world.particles, {
      x: PLAYER_X + PLAYER_SIZE.width / 2,
      y: player.y,
      count: 6,
      colors: ['#ffffff'],
      speed: 120,
      upward: false,
      size: 4,
      life: 0.3,
      gravity: false,
    });
  }
}

// 중력과 착지
function movePlayer(world: RunnerWorld, dt: number): void {
  'worklet';
  const { player } = world;
  player.vy += GRAVITY * dt;
  player.y += player.vy * dt;
  if (player.y >= GROUND_Y) {
    const landed = player.jumpsUsed > 0;
    player.y = GROUND_Y;
    player.vy = 0;
    player.jumpsUsed = 0;
    if (landed && world.phase === 'running') {
      spawnBurst(world.particles, {
        x: PLAYER_X + PLAYER_SIZE.width / 2,
        y: GROUND_Y,
        count: 5,
        colors: DUST_COLORS,
        speed: 90,
        upward: true,
        size: 4,
        life: 0.35,
        gravity: true,
      });
    }
  }
}

// 장애물과 부딪혔는지 확인하고 하트를 줄인다
function checkObstacles(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  if (world.invincible > 0) return;
  const playerBox = shrinkBox(getPlayerBox(world), HIT_INSET);
  for (const obstacle of world.obstacles) {
    if (obstacle.hit) continue;
    const x = courseToScreenX(world, obstacle.x);
    // 달리는 사람 근처의 장애물만 본다
    if (x > PLAYER_X + PLAYER_SIZE.width || x + obstacle.width < PLAYER_X) continue;
    const box = shrinkBox({ x, y: GROUND_Y - obstacle.height, width: obstacle.width, height: obstacle.height }, HIT_INSET);
    if (!boxesOverlap(playerBox, box)) continue;

    obstacle.hit = true;
    world.hits += 1;
    world.hearts -= 1;
    world.invincible = INVINCIBLE_SECONDS;
    world.shake = SHAKE_SECONDS;
    spawnBurst(world.particles, {
      x: PLAYER_X + PLAYER_SIZE.width,
      y: world.player.y - PLAYER_SIZE.height / 2,
      count: 14,
      colors: HIT_COLORS,
      speed: 260,
      upward: false,
      size: 5,
      life: 0.45,
      gravity: true,
    });
    if (world.hearts <= 0) {
      world.phase = 'failed';
      events.push({ type: 'fail' });
    } else {
      events.push({ type: 'hit', hearts: world.hearts });
    }
    return;
  }
}

// 러너 한 프레임
export function stepRunner(world: RunnerWorld, dt: number, touch: TouchInput, events: RunnerEvent[]): void {
  'worklet';
  world.time += dt;
  world.particles = updateParticles(world.particles, dt);
  world.shake = Math.max(0, world.shake - dt);
  world.invincible = Math.max(0, world.invincible - dt);

  switch (world.phase) {
    case 'ready':
      // 처음 누르면 달리기 시작 (이 누름으로는 점프하지 않는다)
      if (touch.presses > 0) {
        world.phase = 'running';
        events.push({ type: 'start' });
      }
      return;

    case 'running':
      if (touch.presses > 0) tryJump(world, events);
      movePlayer(world, dt);
      world.distance += world.speed * dt;
      checkObstacles(world, events);
      if (world.phase === 'running' && world.distance >= world.courseLength) {
        world.phase = 'cleared';
        spawnConfetti(world.particles, RUNNER_WORLD_SIZE.width, CONFETTI_COLORS);
        events.push({ type: 'clear', hits: world.hits });
      }
      return;

    case 'cleared':
      // 결승선을 지나서도 계속 달리며 축하 (더 부딪히지 않음)
      movePlayer(world, dt);
      world.distance += world.speed * dt;
      return;

    case 'failed':
      // 공중에서 실패했으면 땅까지 떨어진다
      movePlayer(world, dt);
      return;
  }
}
