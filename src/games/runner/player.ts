import type { Box } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { knockDown } from './damage';
import { groundTopAt } from './ground';
import { shoesScale } from './shoes';
import {
  BIKE_CRUISE,
  BIKE_FAST,
  BIKE_SLOW,
  SHOES_SPEED,
  STUMBLE_SLOW,
  WALK_RATIO,
  COYOTE_SECONDS,
  GIFT_PUSH_SECONDS,
  GIFT_PUSH_SPEED,
  GRAVITY,
  JUMP_SPEED,
  PLAYER_SIZE,
  SCREEN_LEFT_MARGIN,
  SNAP_DISTANCE,
  SPRING_SPEED,
  STEP_TOLERANCE,
  WALK_BACK_RATIO,
  WALK_OFF_DROP,
} from './physics';
import {
  fallLimit,
  groundUnder,
  holeAt,
  landingSurface,
  playerCenter,
  stepOnCloud,
  supportOf,
  type Surface,
  cloudLeft,
} from './terrain';
import type { RunnerEvent, RunnerWorld } from './world';

// 사람 움직임 (worklet, 2026-12-19 러너 개편 2): ◀ ▶ 걷기(턱은 막힘), 점프 한 번(2단 점프 없음), 중력과 착지(땅·구름),
// 비탈 따라 걷기, 스프링, 구덩이·물에 빠짐. 밟을 수 있는 면 계산은 terrain.ts

const DUST_COLORS = ['#a0743f', '#c49a6c', '#8b5a2b'] as const;
const CLOUD_DUST = ['#ffffff', '#e6eef7'] as const;
const PIT_COLORS = ['#6b4a2b', '#a0743f', '#ffffff'] as const;
const SPLASH_COLORS = ['#ffffff', '#7cc4f5', '#2f7fd1'] as const;

// 사람의 화면 가로 위치 (몸 왼쪽 끝)
export function playerScreenX(world: RunnerWorld): number {
  'worklet';
  return world.distance - world.scroll;
}

// 판정 상자 (화면 좌표)
export function getPlayerBox(world: RunnerWorld): Box {
  'worklet';
  // 번개 운동화로 커지면 부딪히는 몸도 같이 커진다 (발 자리와 몸 가운데는 그대로). 땅·구덩이 판정은 이 상자를 쓰지 않는다
  const scale = shoesScale(world);
  const height = PLAYER_SIZE.height * scale;
  const width = PLAYER_SIZE.width * (1 + (scale - 1) * 0.6);
  return { x: playerScreenX(world) + (PLAYER_SIZE.width - width) / 2, y: world.player.y - height, width, height };
}

// 몸 앞 PAD_LOOK 안에 물 위 발판(구름·스프링·흙섬)이 있는지. 있으면 뛴 길을 걷는 빠르기로 (자전거·운동화로 지나치지 않게)
const PAD_LOOK = 320;
function platformAhead(world: RunnerWorld): boolean {
  'worklet';
  const center = playerCenter(world);
  for (const cloud of world.clouds) {
    if (!cloud.sink && cloud.x + cloud.width > center - 4 && cloud.x < center + PAD_LOOK) return true;
  }
  return false;
}

// 점프 (땅 위나 끝에서 막 걸어 나간 순간에만, 공중에서는 다시 못 뛴다)
export function jump(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const { player } = world;
  if (player.jumpsUsed !== 0) return;
  player.vy = -JUMP_SPEED;
  player.jumpsUsed = 1;
  player.grounded = false;
  player.coyote = 0;
  // 물 위 발판 구간에서 뛰면 공중에서는 걷는 빠르기로 (자전거·운동화로 발판을 지나치지 않게)
  world.padFlight = platformAhead(world);
  events.push({ type: 'jump' });
}

// 몸 한쪽 끝(앞으로 갈 땐 앞 끝, 뒤로 갈 땐 뒤 끝)에 발보다 높은 턱이 있는지
function blockedAt(world: RunnerWorld, x: number): boolean {
  'worklet';
  const top = groundTopAt(world.ground, x);
  return top !== null && world.player.y - top > STEP_TOLERANCE;
}

// ◀ ▶ 걷기: 앞으로는 코스 속도, 뒤로는 조금 느리게. 턱(벽)에 막히고, 화면 왼쪽 끝과 코스 시작보다 뒤로는 못 간다.
// 전기자전거면 앞으로만 간다: 그냥 두면 조금 빠르게, ▶ 더 빠르게, ◀ 느리게.
// 번개 운동화는 보통처럼 ◀ ▶로 조종하고(안 누르면 멈춤) 빠르기만 빠르다 (2026-12-20 사용자 결정, 자전거보다 먼저)
function stepWalk(world: RunnerWorld, dt: number): void {
  'worklet';
  // 상자를 몸으로 깬 직후: 뒤로 밀려나며 점점 멈춘다 (앞으로 못 감, 벽·화면 왼쪽 끝에서 멈춤)
  if (world.pushBack > 0) {
    const back = GIFT_PUSH_SPEED * (world.pushBack / GIFT_PUSH_SECONDS) * dt;
    const next = Math.max(world.distance - back, world.scroll + SCREEN_LEFT_MARGIN, 0);
    if (!blockedAt(world, next + 3)) world.distance = next;
    return;
  }
  // 장애물에 부딪혀 휘청이는 동안은 느리게
  const slow = world.stumble > 0 ? STUMBLE_SLOW : 1;
  // 스프링 발판에서 튀어 오른 동안 앞으로는 걷는 빠르기 (자전거는 안 눌러도 앞으로)
  const onBike = world.bike && world.shoes <= 0;
  // 자전거는 ◀를 누르면 공중에서 멈춰 발판 위로 맞춘다
  if (world.padFlight && onBike && world.walk < 0) return;
  if (world.padFlight && (world.walk > 0 || (world.walk === 0 && onBike))) {
    world.facing = 1;
    const next = world.distance + world.speed * WALK_RATIO * slow * dt;
    if (!blockedAt(world, next + PLAYER_SIZE.width - 3)) world.distance = next;
    return;
  }
  // 전기자전거(운동화를 안 신었을 때)는 앞으로만 간다
  if (world.bike && world.shoes <= 0) {
    world.facing = 1;
    const scale = world.walk > 0 ? BIKE_FAST : world.walk < 0 ? BIKE_SLOW : BIKE_CRUISE;
    const next = world.distance + world.speed * scale * slow * dt;
    if (!blockedAt(world, next + PLAYER_SIZE.width - 3)) world.distance = next;
    return;
  }
  if (world.walk === 0) return;
  world.facing = world.walk > 0 ? 1 : -1;
  // 보통은 걷기(WALK_RATIO), 번개 운동화면 ◀ ▶ 그대로 조종하며 빠르게(SHOES_SPEED)
  const pace = world.speed * (world.shoes > 0 ? SHOES_SPEED : WALK_RATIO);
  const step = (world.walk > 0 ? pace * dt : -pace * WALK_BACK_RATIO * dt) * slow;
  let next = world.distance + step;
  next = Math.max(next, world.scroll + SCREEN_LEFT_MARGIN, 0);
  const edge = step > 0 ? next + PLAYER_SIZE.width - 3 : next + 3;
  if (blockedAt(world, edge)) return;
  world.distance = next;
}

// 걷고 나서 이번 프레임 가로 빠르기를 기억한다 (달리며 던진 물풍선이 그만큼 더 날아가게, balloons.ts)
export function walkPlayer(world: RunnerWorld, dt: number): void {
  'worklet';
  const before = world.distance;
  stepWalk(world, dt);
  world.playerVx = dt > 0 ? (world.distance - before) / dt : 0;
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
function land(world: RunnerWorld, surface: Surface): void {
  'worklet';
  const { player } = world;
  world.padFlight = false;
  player.y = surface.top;
  player.vy = 0;
  player.jumpsUsed = 0;
  player.grounded = true;
  player.cloud = surface.cloud;
  player.coyote = 0;
  stepOnCloud(world, surface.cloud);
  if (world.phase !== 'running') return;
  spawnBurst(world.particles, {
    x: playerScreenX(world) + PLAYER_SIZE.width / 2, y: surface.top, count: 5,
    colors: surface.cloud < 0 ? DUST_COLORS : CLOUD_DUST, speed: 90, upward: true, size: 4, life: 0.35, gravity: true,
  });
}

// 구덩이·물에 빠짐 → 쓰러짐 (목숨 하나, 무적이어도 빠지면 쓰러진다)
function fallIn(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const reason = holeAt(world, playerCenter(world)) === 'water' ? 'water' : 'pit';
  world.player.fallen = true;
  knockDown(world, events, reason, playerScreenX(world) + PLAYER_SIZE.width / 2, world.player.y,
    reason === 'water' ? SPLASH_COLORS : PIT_COLORS);
}

// 중력, 착지(땅·구름), 비탈·구름을 따라 움직임, 끝에서 걸어 나가면 떨어짐, 스프링, 구덩이·물·틈에 빠짐
export function movePlayer(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  const { player } = world;
  // 구덩이·물에 빠졌으면 화면 아래로 떨어진다
  if (player.fallen) {
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;
    return;
  }
  if (player.grounded) {
    // 좌우로 움직이는 발판 위면 발판과 함께 움직인다
    if (player.cloud >= 0) {
      const cloud = world.clouds[player.cloud];
      if (cloud.slide > 0) {
        world.distance += cloudLeft(cloud, world.time) - cloudLeft(cloud, world.time - dt);
        world.distance = Math.max(world.distance, world.scroll + SCREEN_LEFT_MARGIN);
      }
    }
    const support = supportOf(world, player.cloud);
    // 내리막은 따라 내려가고, 한 번에 많이 낮아지면(내려가는 턱) 걸어 나가 떨어진다
    if (support !== null && support.top <= player.y + WALK_OFF_DROP) {
      player.y = support.top;
      // 땅 위 스프링, 또는 스프링 발판(스프링 물길 구간) 위면 튀어 오른다
      const springPad = support.cloud >= 0 ? world.clouds[support.cloud] : null;
      if (world.phase === 'running' && (springPad !== null ? springPad.spring : springUnder(world))) {
        if (springPad !== null) springPad.bounceTime = world.time;
        world.padFlight = springPad !== null;
        player.cloud = -1;
        player.vy = -SPRING_SPEED;
        player.grounded = false;
        player.jumpsUsed = 1;
        events.push({ type: 'spring' });
      }
      return;
    }
    // 끝에서 걸어 나감: 잠깐은 점프를 할 수 있다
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
      land(world, surface);
      return;
    }
  }
  // 비탈이 발밑으로 올라와 발이 조금 땅속에 들어갔으면 위로 올려 세운다
  const ground = groundUnder(world);
  if (ground !== null && player.y > ground && player.y - ground <= SNAP_DISTANCE) {
    if (player.vy >= 0) {
      land(world, { top: ground, cloud: -1 });
      return;
    }
    player.y = ground;
  }
  if (world.phase === 'running' && player.y > fallLimit(world)) fallIn(world, events);
}
