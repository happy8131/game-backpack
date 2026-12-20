import { spawnBurst } from '../action/particles';
import { knockDown } from './damage';
import { groundTopAt } from './ground';
import { bumpObstacle } from './obstacles';
import { LOG_SPEED, SHOT_FLIGHT_SECONDS, SHOT_GRAVITY, SHOT_RADIUS, STONE_SPEED } from './boss-specs';
import { PLAYER_SIZE, RUNNER_WORLD_SIZE } from './physics';
import type { RunnerEvent, RunnerWorld } from './world';

// 보스가 던진 것 (worklet, 18-5e): 포물선(흙덩이·솔방울·꿀단지), 땅을 굴러오는 통나무, 곧게 날아오는 돌.
// 사람에게 닿으면 쓰러짐(자전거면 자전거만 날아감), 번개 운동화면 부서진다. 도토리로는 못 막는다

export type ShotKind = keyof typeof SHOT_RADIUS;

export type BossShot = {
  kind: ShotKind;
  // 가운데 위치 (x는 코스, y는 화면), 속도, 떨어지는 힘, 땅에서 남은 튀기 횟수, 회전
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  bounces: number;
  spin: number;
};

const SHOT_COLORS: Record<ShotKind, readonly string[]> = {
  clod: ['#8a5a2b', '#5b3a1e', '#c98b4a'],
  cone: ['#9a6b3a', '#6b4423', '#d9a066'],
  honey: ['#ffb020', '#ffd23f', '#ffffff'],
  log: ['#8a5a2b', '#c98b4a', '#5b3a1e'],
  stone: ['#8e8e93', '#636366', '#c7c7cc'],
};

// 사람 발 근처를 향해 SHOT_FLIGHT_SECONDS(배율 timeScale) 만에 떨어지는 포물선
export function throwArc(world: RunnerWorld, kind: ShotKind, x: number, y: number, targetX: number, timeScale: number, bounces: number): void {
  'worklet';
  const t = SHOT_FLIGHT_SECONDS * timeScale;
  const targetY = world.player.y - 10;
  world.bossShots.push({
    kind, x, y, vx: (targetX - x) / t, vy: (targetY - y - 0.5 * SHOT_GRAVITY * t * t) / t, gravity: SHOT_GRAVITY, bounces, spin: 0,
  });
}

// 땅을 따라 왼쪽으로 굴러오는 통나무 (뛰어넘는다)
export function rollLog(world: RunnerWorld, x: number): void {
  'worklet';
  const ground = groundTopAt(world.ground, x) ?? world.player.y;
  world.bossShots.push({ kind: 'log', x, y: ground - SHOT_RADIUS.log, vx: -LOG_SPEED, vy: 0, gravity: 0, bounces: 0, spin: 0 });
}

// 가슴 높이로 곧게 날아오는 돌 (뛰어넘는다)
export function throwStone(world: RunnerWorld, x: number, y: number): void {
  'worklet';
  world.bossShots.push({ kind: 'stone', x, y, vx: -STONE_SPEED, vy: 0, gravity: 0, bounces: 0, spin: 0 });
}

function burst(world: RunnerWorld, shot: BossShot): void {
  'worklet';
  spawnBurst(world.particles, {
    x: shot.x - world.scroll, y: shot.y, count: 10, colors: SHOT_COLORS[shot.kind], speed: 180, upward: true, size: 4, life: 0.4, gravity: true,
  });
}

// 날아가기, 땅에 닿으면 튀거나 부서짐, 사람에게 닿았는지
export function updateBossShots(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  const kept: BossShot[] = [];
  const left = world.distance;
  const top = world.player.y - PLAYER_SIZE.height;
  for (const shot of world.bossShots) {
    const r = SHOT_RADIUS[shot.kind];
    shot.vy += shot.gravity * dt;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.spin += (shot.vx / r) * dt;
    const ground = groundTopAt(world.ground, shot.x);
    if (shot.kind === 'log' && ground !== null) shot.y = ground - r;
    else if (shot.gravity > 0 && ground !== null && shot.vy > 0 && shot.y + r >= ground) {
      if (shot.bounces > 0) {
        shot.bounces -= 1;
        shot.y = ground - r;
        // 낮게 한 번 튄다 (뛰어넘을 수 있게)
        shot.vy = -shot.vy * 0.4;
      } else {
        burst(world, shot);
        continue;
      }
    }
    const screenX = shot.x - world.scroll;
    if (screenX < -40 || screenX > RUNNER_WORLD_SIZE.width + 80 || shot.y > world.camera + RUNNER_WORLD_SIZE.height + 40) continue;
    // 사람에게 닿음 (원과 몸 상자, 조금 봐줌)
    const nearX = Math.max(left + 3, Math.min(shot.x, left + PLAYER_SIZE.width - 3));
    const nearY = Math.max(top + 3, Math.min(shot.y, world.player.y - 2));
    const hit = world.phase === 'running' && (shot.x - nearX) ** 2 + (shot.y - nearY) ** 2 < r * r;
    if (hit && world.shoes > 0) {
      burst(world, shot);
      continue;
    }
    if (hit && world.invincible <= 0) {
      burst(world, shot);
      // 2026-12-20 사용자 결정: 보스가 던진 것에 맞으면 쓰러지지 않고 장애물처럼 에너지(시간)가 닳는다.
      // 자전거를 타고 있으면 장애물처럼 자전거만 날아간다. 보스 몸에 닿으면 여전히 쓰러짐(boss.ts)
      if (world.bike) knockDown(world, events, 'hit', screenX, shot.y, SHOT_COLORS[shot.kind]);
      else bumpObstacle(world, events, screenX, shot.y);
      continue;
    }
    kept.push(shot);
  }
  world.bossShots = kept;
}
