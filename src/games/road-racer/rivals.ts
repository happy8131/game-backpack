import { spendBoostCan } from './boost';
import { driveCar } from './car';
import { isRoughAt, laneCount, laneXAt, medianHalfAt, roadCenterAt } from './course';
import {
  OBSTACLE_SIZES,
  RIVAL_BLIND_SECONDS,
  RIVAL_LOOK_AHEAD,
  RIVAL_THINK_SECONDS,
  RUBBER_BAND_FAST,
  RUBBER_BAND_RANGE,
  RUBBER_BAND_SLOW,
  RUBBER_BAND_START,
} from './physics';
import type { RaceWorld, Rival } from './world';

// AI 차 (worklet): 앞을 보고 세 줄(왼쪽·가운데·오른쪽) 중 장애물이 없고 캔·발판이 있는 줄을 골라 그쪽으로 핸들을 꺾는다.
// 가끔 실수로 장애물을 못 보고, 캔이 있으면 가끔 부스터를 쓴다. 내 차와 너무 벌어지면 살짝 늦추거나 빨라진다

// 앞차를 피하기 시작하는 거리
const CAR_AVOID_DISTANCE = 140;
// 갈림길에서 느린 편한 길을 꺼리는 정도 (장애물 하나보다 작아서 막히면 편한 길로 간다)
const ROUGH_PENALTY = 150;

// 줄마다 점수 (클수록 좋음)
function laneScore(world: RaceWorld, rival: Rival, x: number): number {
  'worklet';
  let score = -Math.abs(x - rival.x) * 0.2;
  if (rival.blind <= 0) {
    for (const obstacle of world.obstacles) {
      if (obstacle.knocked) continue;
      const ahead = obstacle.d - rival.d;
      if (ahead < -40 || ahead > RIVAL_LOOK_AHEAD) continue;
      // 회전초는 움직이니 더 넓게 피한다
      const margin = obstacle.kind === 'tumbleweed' ? 70 : 30;
      if (Math.abs(obstacle.x - x) < (OBSTACLE_SIZES[obstacle.kind].width + margin) / 2) score -= 1000 - ahead;
    }
  }
  // 바로 앞의 느린 차도 피한다 (뒤에 막혀 밀리지 않게)
  const cars = [world.car, ...world.rivals];
  for (const other of cars) {
    if (other === rival) continue;
    const ahead = other.d - rival.d;
    if (ahead > 0 && ahead < CAR_AVOID_DISTANCE && other.speed < rival.speed + 20 && Math.abs(other.x - x) < 30) {
      score -= 300 - ahead;
    }
  }
  for (const can of world.cans) {
    const ahead = can.d - rival.d;
    if (!can.taken && ahead > 0 && ahead < 220 && Math.abs(can.x - x) < 20) score += 60;
  }
  for (const pad of world.pads) {
    const ahead = pad.d - rival.d;
    if (ahead > 0 && ahead < 220 && Math.abs(pad.x - x) < 20) score += 80;
  }
  // 앞쪽 갈림길 가운데 섬(길 밖)으로는 안 간다
  const ahead = rival.d + 150;
  if (Math.abs(x - roadCenterAt(world.road, ahead)) < medianHalfAt(world.road, ahead) + 16) score -= 2000;
  // 갈림길의 울퉁불퉁한 편한 길은 느려서 조금 꺼린다
  if (isRoughAt(world.road, rival.d + 120, x)) score -= ROUGH_PENALTY;
  return score;
}

function chooseLane(world: RaceWorld, rival: Rival): void {
  'worklet';
  // 실수: 가끔 잠깐 장애물을 못 본다
  if (rival.blind <= 0 && Math.random() < rival.skill.mistake * RIVAL_THINK_SECONDS) rival.blind = RIVAL_BLIND_SECONDS;
  const look = rival.d + 60;
  const lanes = laneCount(world.road, look);
  let best = -1e9;
  for (let lane = 0; lane < lanes; lane += 1) {
    const x = laneXAt(world.road, look, lane);
    const score = laneScore(world, rival, x);
    if (score > best) {
      best = score;
      rival.targetX = x;
    }
  }
}

// 경주 붙이기: 내 차보다 많이 앞서면 늦추고, 많이 뒤처지면 빠르게 (내 차가 달리는 동안만)
function rubberBand(world: RaceWorld, rival: Rival): number {
  'worklet';
  if (world.phase !== 'racing') return 1;
  const gap = rival.d - world.car.d;
  if (gap > RUBBER_BAND_START) return 1 - Math.min(RUBBER_BAND_SLOW, ((gap - RUBBER_BAND_START) / RUBBER_BAND_RANGE) * RUBBER_BAND_SLOW * 4);
  if (gap < -RUBBER_BAND_START) return 1 + Math.min(RUBBER_BAND_FAST, ((-gap - RUBBER_BAND_START) / RUBBER_BAND_RANGE) * RUBBER_BAND_FAST * 4);
  return 1;
}

function moveRival(world: RaceWorld, rival: Rival, dt: number): void {
  'worklet';
  rival.blind = Math.max(0, rival.blind - dt);
  rival.think -= dt;
  if (rival.think <= 0 && world.phase !== 'countdown') {
    rival.think = RIVAL_THINK_SECONDS;
    chooseLane(world, rival);
  }
  // 부스터: 캔이 있으면 기다렸다가 쓴다 (실력이 좋을수록 자주)
  rival.boostWait -= dt;
  if (rival.boostWait <= 0 && world.phase !== 'countdown') {
    rival.boostWait = 1;
    if (Math.random() < rival.skill.boost) spendBoostCan(rival);
  }
  const step = rival.skill.steer * dt;
  const dx = Math.max(-step, Math.min(step, rival.targetX - rival.x));
  driveCar(world, rival, dt, dx, rival.skill.speed * rubberBand(world, rival));
}

export function moveRivals(world: RaceWorld, dt: number): void {
  'worklet';
  for (const rival of world.rivals) moveRival(world, rival, dt);
}
