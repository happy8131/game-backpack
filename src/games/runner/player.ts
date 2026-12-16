import type { Box } from '../action/collision';
import { spawnBurst } from '../action/particles';
import {
  COYOTE_SECONDS,
  DOUBLE_JUMP_SPEED,
  FAST_FALL_SPEED,
  GRAVITY,
  JUMP_SPEED,
  PLAYER_SIZE,
  PLAYER_X,
  SHAKE_SECONDS,
  SLIDE_HEIGHT,
  SLIDE_SECONDS,
  SNAP_DISTANCE,
  SPRING_SPEED,
  WALK_OFF_DROP,
  WALL_HOP_SPEED,
} from './physics';
import { hurt } from './damage';
import {
  fallLimit,
  groundUnder,
  holeAt,
  landingSurface,
  playerCenter,
  stepOnCloud,
  supportOf,
  wallAhead,
  type Surface,
} from './terrain';
import type { RunnerEvent, RunnerWorld } from './world';

// 달리는 사람 움직임 (worklet): 점프·2단 점프, 숙이기(공중이면 빠르게 떨어진 뒤 숙임), 중력과 착지(땅·구름),
// 비탈 따라 달리기, 턱 벽에 부딪힘, 스프링, 빠짐, 판정 상자. 밟을 수 있는 면 계산은 terrain.ts

const DUST_COLORS = ['#a0743f', '#c49a6c', '#8b5a2b'] as const;
const CLOUD_DUST = ['#ffffff', '#e6eef7'] as const;
const PIT_COLORS = ['#6b4a2b', '#a0743f', '#ffffff'] as const;
const SPLASH_COLORS = ['#ffffff', '#7cc4f5', '#2f7fd1'] as const;
const WALL_COLORS = ['#ffffff', '#ffd23f', '#a0743f'] as const;

export function isSliding(world: RunnerWorld): boolean {
  'worklet';
  return world.player.slideTime > 0;
}

// 판정 상자 (화면 좌표). 숙이면 키가 낮아진다
export function getPlayerBox(world: RunnerWorld): Box {
  'worklet';
  const height = isSliding(world) ? SLIDE_HEIGHT : PLAYER_SIZE.height;
  return { x: PLAYER_X, y: world.player.y - height, width: PLAYER_SIZE.width, height };
}

// 누르면 점프, 공중에서 한 번 더 누르면 2단 점프. 숙이던 중이면 숙이기를 멈추고 뛴다
export function jump(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const { player } = world;
  if (player.jumpsUsed === 0) {
    player.vy = -JUMP_SPEED;
    player.jumpsUsed = 1;
    player.grounded = false;
    player.coyote = 0;
    player.slideTime = 0;
    player.slideQueued = false;
    events.push({ type: 'jump' });
  } else if (player.jumpsUsed === 1) {
    player.vy = -DOUBLE_JUMP_SPEED;
    player.jumpsUsed = 2;
    player.slideQueued = false;
    events.push({ type: 'doubleJump' });
    spawnBurst(world.particles, {
      x: PLAYER_X + PLAYER_SIZE.width / 2, y: player.y, count: 6, colors: ['#ffffff'],
      speed: 120, upward: false, size: 4, life: 0.3, gravity: false,
    });
  }
}

function startSlide(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  world.player.slideTime = SLIDE_SECONDS;
  events.push({ type: 'slide' });
}

// 아래로 밀기: 서 있으면 바로 숙이고, 공중이면 빠르게 떨어진 뒤 내려서자마자 숙인다
export function slide(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const { player } = world;
  if (player.grounded) {
    startSlide(world, events);
    return;
  }
  player.vy = Math.max(player.vy, FAST_FALL_SPEED);
  player.slideQueued = true;
}

// 스프링 발판 위에 섰는지 (땅 위에서만)
function springUnder(world: RunnerWorld): boolean {
  'worklet';
  const center = playerCenter(world);
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'spring' && center >= obstacle.x && center <= obstacle.x + obstacle.width) return true;
  }
  return false;
}

// 면(땅·구름)에 내려선 순간
function land(world: RunnerWorld, surface: Surface, events: RunnerEvent[]): void {
  'worklet';
  const { player } = world;
  player.y = surface.top;
  player.vy = 0;
  player.jumpsUsed = 0;
  player.grounded = true;
  player.cloud = surface.cloud;
  player.coyote = 0;
  stepOnCloud(world, surface.cloud);
  if (world.phase !== 'running') return;
  spawnBurst(world.particles, {
    x: PLAYER_X + PLAYER_SIZE.width / 2, y: surface.top, count: 5, colors: surface.cloud < 0 ? DUST_COLORS : CLOUD_DUST,
    speed: 90, upward: true, size: 4, life: 0.35, gravity: true,
  });
  if (player.slideQueued) {
    player.slideQueued = false;
    startSlide(world, events);
  }
}

// 구덩이·물에 빠짐 → 하트와 관계없이 바로 실패
function fallIn(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const reason = holeAt(world, playerCenter(world)) === 'water' ? 'water' : 'pit';
  world.player.fallen = true;
  world.hits += 1;
  world.hearts = 0;
  world.shake = SHAKE_SECONDS;
  spawnBurst(world.particles, {
    x: PLAYER_X + PLAYER_SIZE.width / 2, y: world.player.y, count: 14, colors: reason === 'water' ? SPLASH_COLORS : PIT_COLORS,
    speed: 220, upward: true, size: 5, life: 0.5, gravity: true,
  });
  world.phase = 'failed';
  events.push({ type: 'fail', reason });
}

// 턱 벽에 부딪힘: 하트 1개를 잃고 턱 위로 튀어 오른다 (무적 중이거나 결승선 뒤면 다치지 않고 올라가기만 함)
function bumpWall(world: RunnerWorld, wallTop: number, events: RunnerEvent[]): void {
  'worklet';
  const { player } = world;
  if (world.phase === 'running' && world.invincible <= 0) {
    hurt(world, events, PLAYER_X + PLAYER_SIZE.width, player.y - PLAYER_SIZE.height / 2, WALL_COLORS);
  }
  player.y = wallTop;
  player.vy = -WALL_HOP_SPEED;
  player.grounded = false;
  player.cloud = -1;
  player.coyote = 0;
  player.jumpsUsed = 1;
  player.slideTime = 0;
  player.slideQueued = false;
}

// 중력, 착지(땅·구름), 비탈·구름을 따라 움직임, 끝에서 걸어 나가면 떨어짐, 턱 벽, 스프링, 구덩이·물·틈에 빠짐
export function movePlayer(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  const { player } = world;
  player.slideTime = Math.max(0, player.slideTime - dt);
  // 구덩이·물에 빠졌으면 화면 아래로 떨어진다
  if (player.fallen) {
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;
    return;
  }
  if (world.phase !== 'failed') {
    const wallTop = wallAhead(world);
    if (wallTop !== null) {
      // 구덩이·물·틈 위 공중에서 벽에 닿음 = 빠진 것 (하트만 잃고 올라가지 않는다)
      if (!player.grounded && world.phase === 'running' && holeAt(world, playerCenter(world)) !== null) {
        fallIn(world, events);
        return;
      }
      bumpWall(world, wallTop, events);
      return;
    }
  }
  if (player.grounded) {
    const support = supportOf(world, player.cloud);
    // 내리막은 따라 내려가고, 한 번에 많이 낮아지면(내려가는 턱) 걸어 나가 떨어진다
    if (support !== null && support.top <= player.y + WALK_OFF_DROP) {
      player.y = support.top;
      if (support.cloud < 0 && world.phase === 'running' && springUnder(world)) {
        player.vy = -SPRING_SPEED;
        player.grounded = false;
        player.jumpsUsed = 1;
        player.slideTime = 0;
        events.push({ type: 'spring' });
      }
      return;
    }
    // 끝에서 걸어 나감: 잠깐은 한 번 점프를 할 수 있다
    player.grounded = false;
    player.coyote = COYOTE_SECONDS;
    player.vy = 0;
  }
  if (player.jumpsUsed === 0) {
    player.coyote -= dt;
    if (player.coyote <= 0) player.jumpsUsed = 1;
  }
  const previousFeet = player.y;
  player.vy += GRAVITY * dt;
  player.y += player.vy * dt;
  if (player.vy >= 0) {
    const surface = landingSurface(world, previousFeet, player.y);
    if (surface !== null) {
      land(world, surface, events);
      return;
    }
  }
  // 비탈이 발밑으로 올라와 발이 조금 땅속에 들어갔으면 위로 올려 세운다
  const ground = groundUnder(world);
  if (ground !== null && player.y > ground && player.y - ground <= SNAP_DISTANCE) {
    if (player.vy >= 0) {
      land(world, { top: ground, cloud: -1 }, events);
      return;
    }
    player.y = ground;
  }
  if (world.phase === 'running' && player.y > fallLimit(world)) fallIn(world, events);
}
