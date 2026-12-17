import { roadCenterAt, roadWidthAt } from './course';
import {
  CAR_HEIGHT,
  CURB_WIDTH,
  CAR_WIDTH,
  CONE_FLY_SPEED,
  CONE_SLOWDOWN,
  HIT_SECONDS,
  OBSTACLE_SIZES,
  OIL_SLOWDOWN,
  SIDE_PUSH,
  SLIP_SECONDS,
  TRUCK_BUMP_RATIO,
  TRUCK_SPEED,
} from './physics';
import type { Obstacle } from './track-objects';
import type { Car, RaceEvent, RaceWorld } from './world';

// 장애물 (worklet): 트럭 움직이기, 회전초 구르기, 튕겨 나간 고깔·회전초, 차(내 차·AI)와 부딪히기

// 튕겨 나간 고깔이 그림에서 사라지는 시간
const CONE_FLY_SECONDS = 0.6;

// 차와 물체가 겹치는지 (가로 x, 앞뒤 d)
export function overlapsCar(car: Car, x: number, d: number, width: number, length: number): boolean {
  'worklet';
  return Math.abs(car.x - x) < (CAR_WIDTH + width) / 2 && Math.abs(car.d - d) < (CAR_HEIGHT + length) / 2;
}

// 고깔과 회전초는 부딪히면 튕겨 나간다
function isKnockable(obstacle: Obstacle): boolean {
  'worklet';
  return obstacle.kind === 'cone' || obstacle.kind === 'tumbleweed';
}

function knockCone(car: Car, cone: Obstacle): void {
  'worklet';
  cone.knocked = true;
  cone.vx = (cone.x >= car.x ? 1 : -1) * CONE_FLY_SPEED;
}

// 장애물 종류별로 부딪혔을 때. 느려졌으면 true
function crash(car: Car, obstacle: Obstacle): boolean {
  'worklet';
  if (isKnockable(obstacle)) {
    knockCone(car, obstacle);
    // 부스터 중에는 그냥 날려 버린다
    if (car.boost > 0) return false;
    car.speed *= CONE_SLOWDOWN;
  } else if (obstacle.kind === 'oil') {
    car.speed *= OIL_SLOWDOWN;
    car.slip = SLIP_SECONDS;
    // 웅덩이 가운데에서 먼 쪽으로 미끄러진다
    car.slipDir = car.x >= obstacle.x ? 1 : -1;
  } else {
    const size = OBSTACLE_SIZES.truck;
    const behind = car.d < obstacle.d - size.length / 2;
    if (behind) {
      // 뒤에서 박음: 트럭 뒤로 밀리고 트럭보다 느려진다
      car.d = obstacle.d - (size.length + CAR_HEIGHT) / 2 - 1;
      car.speed = Math.min(car.speed, TRUCK_SPEED * TRUCK_BUMP_RATIO);
      car.boost = 0;
    } else {
      // 옆에서 닿음: 옆으로 밀리고 조금 느려진다
      car.x += (car.x >= obstacle.x ? 1 : -1) * SIDE_PUSH;
      car.speed *= 0.8;
    }
  }
  car.hit = HIT_SECONDS;
  return true;
}

// 차 한 대가 장애물과 닿는지 보고 부딪힌다. 부딪혔으면 true
function touchObstacle(car: Car, obstacle: Obstacle): boolean {
  'worklet';
  const size = OBSTACLE_SIZES[obstacle.kind];
  if (!overlapsCar(car, obstacle.x, obstacle.d, size.width, size.length)) return false;
  // 흔들리는 동안에는 고깔만 날려 보내고 다시 느려지지는 않는다
  if (car.hit > 0) {
    if (isKnockable(obstacle)) knockCone(car, obstacle);
    return false;
  }
  crash(car, obstacle);
  return true;
}

// 회전초: 도로 안에서 좌우로 구르다가 연석에 닿으면 되돌아간다
function rollTumbleweed(world: RaceWorld, tumbleweed: Obstacle, dt: number): void {
  'worklet';
  const center = roadCenterAt(world.road, tumbleweed.d);
  const reach = roadWidthAt(world.road, tumbleweed.d) / 2 - CURB_WIDTH - OBSTACLE_SIZES.tumbleweed.width / 2;
  tumbleweed.x += tumbleweed.vx * dt;
  if (tumbleweed.x > center + reach) {
    tumbleweed.x = center + reach;
    tumbleweed.vx = -Math.abs(tumbleweed.vx);
  } else if (tumbleweed.x < center - reach) {
    tumbleweed.x = center - reach;
    tumbleweed.vx = Math.abs(tumbleweed.vx);
  }
}

export function updateObstacles(world: RaceWorld, dt: number, events: RaceEvent[]): void {
  'worklet';
  const kept: Obstacle[] = [];
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'truck' && world.phase !== 'countdown') obstacle.d += TRUCK_SPEED * dt;
    if (obstacle.kind === 'tumbleweed' && !obstacle.knocked && world.phase !== 'countdown') rollTumbleweed(world, obstacle, dt);
    if (obstacle.knocked) {
      obstacle.flyTime += dt;
      obstacle.x += obstacle.vx * dt;
      obstacle.d += TRUCK_SPEED * dt;
      if (obstacle.flyTime < CONE_FLY_SECONDS) kept.push(obstacle);
      continue;
    }
    kept.push(obstacle);
    if (world.phase === 'countdown') continue;
    // 내 차 (결승 뒤에는 안 부딪힘)
    if (world.phase === 'racing' && touchObstacle(world.car, obstacle)) {
      events.push({ type: 'hit', kind: obstacle.kind });
    }
    for (const rival of world.rivals) {
      if (obstacle.knocked) break;
      if (rival.finishTime < 0) touchObstacle(rival, obstacle);
    }
  }
  world.obstacles = kept;
}
