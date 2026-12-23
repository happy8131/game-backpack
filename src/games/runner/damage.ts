import { spawnBurst } from '../action/particles';
import { groundTopAt } from './ground';
import { BIKE_LOST_INVINCIBLE, DOWN_SECONDS, GROUND_Y, PLAYER_X, RESPAWN_INVINCIBLE_SECONDS, SHAKE_SECONDS, ENERGY_SECONDS } from './physics';
import { loseBike } from './bike';
import { HIT_PENALTY } from './scoring';
import type { DownReason, RunnerEvent, RunnerWorld } from './world';

// 쓰러짐과 다시 시작 (worklet, 2026-12-19 러너 개편 2): 한 대 맞거나 빠지거나 에너지가 바닥나면 쓰러져 목숨을 하나 잃고,
// 잠시 뒤 지나온 가장 먼 중간 지점(처음이면 출발선)에서 다시 시작한다. 목숨을 다 잃으면 실패

export function knockDown(
  world: RunnerWorld,
  events: RunnerEvent[],
  reason: DownReason,
  x: number,
  y: number,
  colors: readonly string[]
): void {
  'worklet';
  if (world.phase !== 'running') return;
  // 전기자전거를 탄 채 부딪히면 쓰러지는 대신 자전거만 날아간다 (구덩이·물·에너지 바닥은 그대로 쓰러짐)
  if (world.bike) {
    loseBike(world, events);
    if (reason === 'hit') {
      world.invincible = BIKE_LOST_INVINCIBLE;
      world.shake = SHAKE_SECONDS;
      return;
    }
  }
  world.shoes = 0;
  world.hits += 1;
  world.hearts -= 1;
  world.score = Math.max(0, world.score - HIT_PENALTY);
  world.shake = SHAKE_SECONDS;
  world.walk = 0;
  spawnBurst(world.particles, {
    x, y, count: 14, colors, speed: 240, upward: reason === 'pit' || reason === 'water', size: 5, life: 0.5, gravity: true,
  });
  if (world.hearts <= 0) {
    world.phase = 'failed';
    events.push({ type: 'fail', reason });
    return;
  }
  world.phase = 'down';
  world.downTime = DOWN_SECONDS;
  events.push({ type: 'down', hearts: world.hearts, reason, score: world.score });
}

// 지나온 중간 지점을 기억한다
export function passCheckpoints(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  for (const checkpoint of world.checkpoints) {
    if (checkpoint > world.respawnAt && world.distance >= checkpoint) {
      world.respawnAt = checkpoint;
      events.push({ type: 'checkpoint' });
    }
  }
}

// 다시 시작: 기억한 위치에 세우고, 장애물·구름을 처음 상태로, 에너지 가득, 잠깐 무적
export function respawn(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  world.distance = world.respawnAt;
  world.scroll = world.respawnAt - PLAYER_X;
  world.walk = 0;
  world.facing = 1;
  world.balloons = [];
  world.throwCooldown = 0;
  world.giftBoxes = world.startGiftBoxes.map((box) => ({ ...box }));
  // 다시 시작 지점보다 뒤에 놓인 박쥐는 없앤다 (2026-12-20 버그 고침: 다시 시작하면 지나온 박쥐가 한꺼번에 뒤에서 날아왔다)
  world.enemies = world.startEnemies.map((enemy) =>
    enemy.kind === 'bat' && enemy.x <= world.respawnAt ? { ...enemy, state: 'gone' as const } : { ...enemy }
  );
  world.fallingRocks = world.startFallingRocks.map((rock) => ({ ...rock }));
  world.boss = world.startBoss ? { ...world.startBoss } : null;
  world.bossShots = [];
  world.arena = false;
  world.items = [];
  world.bike = false;
  world.shoes = 0;
  world.stumble = 0;
  world.pushBack = 0;
  world.padFlight = false;
  world.playerVx = 0;
  world.energy = ENERGY_SECONDS;
  world.invincible = RESPAWN_INVINCIBLE_SECONDS;
  world.obstacles = world.startObstacles.map((obstacle) => ({ ...obstacle }));
  world.clouds = world.startClouds.map((cloud) => ({ ...cloud }));
  const top = groundTopAt(world.ground, world.respawnAt + 10);
  const { player } = world;
  player.y = top ?? GROUND_Y;
  player.vy = 0;
  player.jumpsUsed = 0;
  player.grounded = true;
  player.cloud = -1;
  player.coyote = 0;
  player.fallen = false;
  world.phase = 'running';
  events.push({ type: 'respawn' });
}
