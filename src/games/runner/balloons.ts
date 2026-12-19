import { spawnBurst } from '../action/particles';
import { hitBossAt } from './boss';
import { hitEnemyAt } from './enemies';
import { giftBoxRect, openGiftBox } from './gift-boxes';
import { groundTopAt } from './ground';
import {
  BALLOON_AIR_GRAVITY,
  BALLOON_AIR_SPEED_X,
  BALLOON_AIR_SPEED_Y,
  BALLOON_GRAVITY,
  BALLOON_MAX,
  BALLOON_RADIUS,
  BALLOON_SPEED_X,
  BALLOON_SPEED_Y,
  BIKE_THROW_HEIGHT,
  THROW_HEIGHT,
  MOB_KINDS,
  PLAYER_SIZE,
  RUNNER_WORLD_SIZE,
  SMASH_POINTS,
  THROW_COOLDOWN_SECONDS,
  type ObstacleKind,
} from './physics';
import type { RunnerEvent, RunnerWorld } from './world';

// 물풍선 던지기 (worklet, 2026-12-19 사용자 결정: 상자 없이 처음부터 늘 던질 수 있다).
// 바라보는 쪽으로 살짝 위로 던져 포물선으로 날아가고, 땅·장애물에 닿으면 터진다.
// 물풍선은 몹(적 enemies.ts, 새)만 잡는다. 통·바위·상자 같은 장애물에 맞으면 그냥 터진다

export type Balloon = {
  // 코스 위 가운데 위치 (x는 코스 좌표, y는 화면 높이)와 속도
  x: number;
  y: number;
  vx: number;
  vy: number;
  // 떨어지는 힘 (땅에서 던진 것과 점프 중 던진 것이 다름)
  gravity: number;
};

// 던지는 것은 도토리 (2026-12-20 사용자 결정: 버블 해달의 방울과 겹치지 않게 물풍선 대신). 코드 이름은 balloon 그대로.
// 맞으면 껍질 조각이 튄다
const SPLASH_COLORS = ['#c98b4a', '#8a5a2b', '#5b3a1e'] as const;
// 물풍선으로 잡을 수 있는 건 몹뿐 (2026-12-20 사용자 결정 "몹만 타격, 장애물은 타격 못 받음"): 장애물에 맞으면 그냥 터진다
const SMASHABLE: readonly ObstacleKind[] = [...MOB_KINDS];

export function throwBalloon(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  // 번개 운동화를 신은 동안은 던질 수 없다 (2026-12-20 사용자 결정, 몸으로 부딪혀 잡는다)
  if (world.shoes > 0) return;
  if (world.throwCooldown > 0 || world.balloons.length >= BALLOON_MAX) return;
  world.throwCooldown = THROW_COOLDOWN_SECONDS;
  world.throwTime = world.time;
  const front = world.facing > 0 ? world.distance + PLAYER_SIZE.width : world.distance;
  // 점프 중이면 예전처럼 위로 포물선
  const air = !world.player.grounded;
  world.balloons.push({
    x: front,
    y: world.player.y - (world.bike ? BIKE_THROW_HEIGHT : THROW_HEIGHT),
    // 달리며 던지면 달리는 빠르기만큼 더 날아간다 (서서 던질 때와 사람 기준 거리가 같아 보이게)
    vx: (air ? BALLOON_AIR_SPEED_X : BALLOON_SPEED_X) * world.facing + world.playerVx,
    vy: -(air ? BALLOON_AIR_SPEED_Y : BALLOON_SPEED_Y),
    gravity: air ? BALLOON_AIR_GRAVITY : BALLOON_GRAVITY,
  });
  events.push({ type: 'throw' });
}

function splash(world: RunnerWorld, x: number, y: number): void {
  'worklet';
  spawnBurst(world.particles, {
    x: x - world.scroll, y, count: 8, colors: SPLASH_COLORS, speed: 150, upward: true, size: 4, life: 0.35, gravity: true,
  });
}

// 날아가기, 땅에 닿으면 터짐, 부술 수 있는 장애물에 맞으면 함께 부서짐, 화면 밖이면 사라짐
export function moveBalloons(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  world.throwCooldown = Math.max(0, world.throwCooldown - dt);
  const kept: Balloon[] = [];
  for (const balloon of world.balloons) {
    balloon.vy += balloon.gravity * dt;
    balloon.x += balloon.vx * dt;
    balloon.y += balloon.vy * dt;
    const screenX = balloon.x - world.scroll;
    if (screenX < -20 || screenX > RUNNER_WORLD_SIZE.width + 20 || balloon.y > world.camera + RUNNER_WORLD_SIZE.height + 40) {
      continue;
    }
    // 적에 먼저 맞는다 (enemies.ts)
    let popped =
      hitEnemyAt(world, balloon.x, balloon.y, BALLOON_RADIUS, events) || hitBossAt(world, balloon.x, balloon.y, BALLOON_RADIUS, events);
    for (let i = 0; i < world.obstacles.length && !popped; i++) {
      const obstacle = world.obstacles[i];
      if (obstacle.kind === 'pit' || obstacle.kind === 'bigPit' || obstacle.kind === 'spring') continue;
      const inside =
        balloon.x + BALLOON_RADIUS > obstacle.x &&
        balloon.x - BALLOON_RADIUS < obstacle.x + obstacle.width &&
        balloon.y + BALLOON_RADIUS > obstacle.y &&
        balloon.y - BALLOON_RADIUS < obstacle.y + obstacle.height;
      if (!inside) continue;
      popped = true;
      if (SMASHABLE.includes(obstacle.kind)) {
        world.obstacles.splice(i, 1);
        world.score += SMASH_POINTS;
        spawnBurst(world.particles, {
          x: obstacle.x + obstacle.width / 2 - world.scroll, y: obstacle.y + obstacle.height / 2, count: 14,
          colors: ['#ffffff', '#ffd23f', '#a0743f'], speed: 220, upward: false, size: 5, life: 0.45, gravity: true,
        });
        events.push({ type: 'smash', score: world.score });
      }
      break;
    }
    if (!popped) {
      // 선물 상자에 맞으면 상자가 깨진다
      for (const box of world.giftBoxes) {
        if (box.opened) continue;
        const rect = giftBoxRect(box);
        if (balloon.x + BALLOON_RADIUS > rect.x && balloon.x - BALLOON_RADIUS < rect.x + rect.width &&
          balloon.y + BALLOON_RADIUS > rect.y && balloon.y - BALLOON_RADIUS < rect.y + rect.height) {
          openGiftBox(world, box, events);
          popped = true;
          break;
        }
      }
    }
    if (!popped) {
      const ground = groundTopAt(world.ground, balloon.x);
      if (ground !== null && balloon.y + BALLOON_RADIUS >= ground) popped = true;
    }
    if (popped) {
      splash(world, balloon.x, balloon.y);
      continue;
    }
    kept.push(balloon);
  }
  world.balloons = kept;
}
