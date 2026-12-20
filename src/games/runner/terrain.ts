import { gapFloor, groundTopAt } from './ground';
import {
  CLOUD_FALL_GRAVITY,
  CLOUD_SLIDE_SPEED,
  CLOUD_SWAY,
  CLOUD_SWAY_SPEED,
  FALL_DEPTH,
  HIPPO_RISE_SPEED,
  HIPPO_SINK_MAX,
  HIPPO_SINK_SPEED,
  LIFT_MAX,
  PIT_EDGE,
  PLAYER_SIZE,
  STEP_TOLERANCE,
} from './physics';
import type { RunnerWorld } from './world';

// 밟을 수 있는 면 (worklet): 땅(높낮이는 ground.ts, 구덩이·물·틈이 아닌 곳)과 구름.
// 구름은 위에서 내려올 때만 밟힌다(아래에서 뛰어오르면 통과). 위아래·좌우로 움직이는 구름, 밟으면 무너지는 구름, 타면 가라앉는 하마,
// 돌기둥 구간의 돌 발판(구름처럼 움직이지만 돌 모양)이 있다. 앞에 높은 턱이 있으면 벽(wallAhead)

export type Cloud = {
  // 코스 위 왼쪽 끝과 폭, 기준 높이(윗면, 화면 좌표)
  x: number;
  width: number;
  baseTop: number;
  // 위아래로 움직이는 구름이면 true (높이 폭 CLOUD_SWAY), 움직임 시작 각도
  moving: boolean;
  phase: number;
  // 무너지는 구름: 밟은 뒤 떨어지기까지 시간 (-1: 무너지지 않음), 밟은 뒤 지난 시간 (-1: 아직 안 밟음)
  crumbleDelay: number;
  crumbleTime: number;
  // 떨어지는 중이면 아래로 내려간 거리와 속도
  drop: number;
  dropSpeed: number;
  // 돌기둥 구간의 돌 발판 (그리기만 다름)
  stone: boolean;
  // 좌우로 움직이는 폭 (0이면 안 움직임), 타면 가라앉는 하마인지와 가라앉은 깊이
  slide: number;
  sink: boolean;
  sinkDepth: number;
  // 다 잠겼는지: 한 번 다 잠기면 끝까지 다시 떠오를 때까지 밟을 수 없다 (2026-12-20 버그 고침:
  // 다 잠긴 순간 떨어지기 시작하면 하마가 조금 떠올라 다시 받아 주기를 되풀이해 죽지도 움직이지도 않았다)
  submerged: boolean;
  // 스프링 발판 (2026-12-21 스프링 물길 구간): 밟으면 튀어 오른다, 마지막으로 튄 시각(눌림 그리기)
  spring: boolean;
  bounceTime: number;
};

// 땅이 없는 곳 (코스 위 왼쪽 끝과 폭). 물: 구름 구간 아래 / 구덩이는 장애물로 따로 있다
export type Water = {
  x: number;
  width: number;
};

export type Surface = { top: number; cloud: number };

// 구름 윗면 높이 (지금 시각 기준)
export function cloudTop(cloud: Cloud, time: number): number {
  'worklet';
  const sway = cloud.moving ? Math.sin(time * CLOUD_SWAY_SPEED + cloud.phase) * CLOUD_SWAY : 0;
  return cloud.baseTop + sway + cloud.drop + cloud.sinkDepth;
}

// 구름 왼쪽 끝 (지금 시각 기준, 좌우로 움직이는 발판이면 흔들린 만큼)
export function cloudLeft(cloud: Cloud, time: number): number {
  'worklet';
  return cloud.slide > 0 ? cloud.x + Math.sin(time * CLOUD_SLIDE_SPEED + cloud.phase) * cloud.slide : cloud.x;
}

// 몸 가운데(코스 위치)가 구덩이·물·틈 위인지. 구덩이·틈이면 'pit', 물이면 'water', 아니면 null
export function holeAt(world: RunnerWorld, center: number): 'pit' | 'water' | null {
  'worklet';
  if (groundTopAt(world.ground, center) === null) return 'pit';
  for (const water of world.waters) {
    if (center > water.x && center < water.x + water.width) return 'water';
  }
  for (const obstacle of world.obstacles) {
    if (obstacle.kind !== 'pit' && obstacle.kind !== 'bigPit') continue;
    if (center > obstacle.x + PIT_EDGE && center < obstacle.x + obstacle.width - PIT_EDGE) return 'pit';
  }
  return null;
}

export function playerCenter(world: RunnerWorld): number {
  'worklet';
  return world.distance + PLAYER_SIZE.width / 2;
}

// 몸 가운데 아래 땅 높이 (구덩이·물·틈이면 null)
export function groundUnder(world: RunnerWorld): number | null {
  'worklet';
  const center = playerCenter(world);
  return holeAt(world, center) === null ? groundTopAt(world.ground, center) : null;
}


// 몸 앞쪽 끝 바로 앞에 발보다 높은 턱이 있으면 그 윗면 높이 (없으면 null)
export function wallAhead(world: RunnerWorld): number | null {
  'worklet';
  const front = world.distance + PLAYER_SIZE.width - 3;
  const top = groundTopAt(world.ground, front);
  if (top === null) return null;
  const rise = world.player.y - top;
  return rise > STEP_TOLERANCE && rise <= LIFT_MAX ? top : null;
}

// 구름이 몸 가운데 아래에 있는지 (떨어지는 구름, 물속에 잠긴 하마는 밟을 수 없음)
function cloudUnder(cloud: Cloud, center: number, time: number): boolean {
  'worklet';
  if (cloud.dropSpeed !== 0 || cloud.submerged) return false;
  const left = cloudLeft(cloud, time);
  return center >= left - 2 && center <= left + cloud.width + 2;
}

// 이보다 아래로 떨어지면 구덩이·물·틈에 빠진 것 (틈은 양쪽 땅 중 낮은 쪽 기준).
// 아래에 아직 밟을 수 있는 구름·돌 발판이 있으면 그보다 아래까지 기다린다
export function fallLimit(world: RunnerWorld): number {
  'worklet';
  const center = playerCenter(world);
  const top = groundTopAt(world.ground, center);
  let limit = top === null ? gapFloor(world.ground, center, world.player.y) : top;
  for (const cloud of world.clouds) {
    if (cloudUnder(cloud, center, world.time)) limit = Math.max(limit, cloudTop(cloud, world.time));
  }
  return limit + FALL_DEPTH;
}

// 지금 서 있을 수 있는 면 (cloudIndex -1: 땅). 서 있던 면이 사라졌으면 null
export function supportOf(world: RunnerWorld, cloudIndex: number): Surface | null {
  'worklet';
  const center = playerCenter(world);
  if (cloudIndex < 0) {
    const top = groundUnder(world);
    return top === null ? null : { top, cloud: -1 };
  }
  const cloud = world.clouds[cloudIndex];
  return cloudUnder(cloud, center, world.time) ? { top: cloudTop(cloud, world.time), cloud: cloudIndex } : null;
}

// 떨어지는 중 발이 previousFeet → feet로 지나며 닿는 면 (가장 위의 것)
export function landingSurface(world: RunnerWorld, previousFeet: number, feet: number): Surface | null {
  'worklet';
  const center = playerCenter(world);
  let best: Surface | null = null;
  for (let i = 0; i < world.clouds.length; i++) {
    const cloud = world.clouds[i];
    if (!cloudUnder(cloud, center, world.time)) continue;
    const top = cloudTop(cloud, world.time);
    // 움직이는 구름이 올라오며 발에 닿는 것도 받아 준다 (여유 8)
    if (previousFeet <= top + 8 && feet >= top && (best === null || top < best.top)) best = { top, cloud: i };
  }
  if (best !== null) return best;
  const ground = groundUnder(world);
  if (ground !== null && previousFeet <= ground + 2 && feet >= ground) return { top: ground, cloud: -1 };
  return null;
}

// 무너지는 구름: 밟은 뒤 시간이 지나면 떨어진다
export function updateClouds(world: RunnerWorld, dt: number): void {
  'worklet';
  for (let i = 0; i < world.clouds.length; i++) {
    const cloud = world.clouds[i];
    // 하마: 서 있는 동안 가라앉고, 내리면 다시 떠오른다
    if (cloud.sink) {
      const standing = world.player.grounded && world.player.cloud === i;
      cloud.sinkDepth = standing
        ? Math.min(HIPPO_SINK_MAX, cloud.sinkDepth + HIPPO_SINK_SPEED * dt)
        : Math.max(0, cloud.sinkDepth - HIPPO_RISE_SPEED * dt);
      if (cloud.sinkDepth >= HIPPO_SINK_MAX) cloud.submerged = true;
      else if (cloud.sinkDepth === 0) cloud.submerged = false;
    }
    if (cloud.crumbleTime >= 0 && cloud.dropSpeed === 0) {
      cloud.crumbleTime += dt;
      if (cloud.crumbleTime >= cloud.crumbleDelay) cloud.dropSpeed = 1;
    }
    if (cloud.dropSpeed > 0) {
      cloud.dropSpeed += CLOUD_FALL_GRAVITY * dt;
      cloud.drop += cloud.dropSpeed * dt;
    }
  }
}

// 구름을 밟은 순간 (무너지는 구름이면 시간을 재기 시작)
export function stepOnCloud(world: RunnerWorld, cloudIndex: number): void {
  'worklet';
  if (cloudIndex < 0) return;
  const cloud = world.clouds[cloudIndex];
  if (cloud.crumbleDelay >= 0 && cloud.crumbleTime < 0) cloud.crumbleTime = 0;
}
