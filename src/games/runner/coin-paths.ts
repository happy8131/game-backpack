import type { Coin } from './coins';
import { GROUND_Y, PLAYER_SIZE } from './physics';
import { coinStartSeconds, flight, landingTime, type FlightKind, type FlightPoint } from './trajectory';

// 동전을 뛴 길에 맞춰 놓는 도구 (코스를 짤 때 JS 스레드에서): 땅에서 뛴 길(한 번 / 2단 / 스프링),
// 길 위 한 점의 발 높이, 뛴 길 전체를 따라 놓는 아치. coins.ts(장애물 동전)와 sky-coins.ts(하늘 동전)가 함께 쓴다

// 아치 동전 사이 시간 간격
const ARC_STEP_SECONDS = 0.1;

// 동전 묶음 하나: 동전들과, 이 묶음을 줍는 동안의 시작·끝 (몸 왼쪽 끝 기준 코스 거리, 이 사이에는 땅 위 줄을 놓지 않음)
export type Placement = { coins: Coin[]; takeoff: number; landing: number };

// 땅에서 뛰었을 때 발 높이 변화 (다시 땅에 닿을 때까지)
function groundPath(kind: FlightKind): FlightPoint[] {
  const path = flight(kind, GROUND_Y);
  const end = landingTime(path, GROUND_Y);
  return path.filter((point) => point.t < end);
}

const PATHS: Record<FlightKind, FlightPoint[]> = {
  single: groundPath('single'),
  double: groundPath('double'),
  spring: groundPath('spring'),
};

export function pathOf(kind: FlightKind): FlightPoint[] {
  return PATHS[kind];
}

// 뛰어서 다시 땅에 닿기까지 걸리는 시간
export function airSeconds(kind: FlightKind): number {
  const path = PATHS[kind];
  return path[path.length - 1].t;
}

// 떠 있는 시간의 한가운데 (이때 몸 가운데가 장애물 가운데 위에 오도록 뛴다).
// 2단 점프는 꼭대기가 뒤쪽으로 치우쳐서, 꼭대기가 아니라 떠 있는 시간의 가운데를 맞춘다
export function middleSeconds(kind: FlightKind): number {
  return airSeconds(kind) / 2;
}

// 뛴 뒤 t초의 발 높이 (GROUND_Y에서 뛴 기준)
export function feetAt(kind: FlightKind, t: number): number {
  const path = PATHS[kind];
  for (const point of path) {
    if (point.t >= t) return point.feet;
  }
  return path[path.length - 1].feet;
}

// 몸 가운데가 center를 지날 때 떠 있는 시간의 한가운데가 되도록 뛴 길을 따라 놓는 아치.
// 뛰는 곳과 착지하는 곳(몸 왼쪽 끝 기준 코스 거리)도 돌려준다
export function arcCoins(center: number, kind: FlightKind, speed: number): Placement {
  const path = PATHS[kind];
  const takeoff = center - PLAYER_SIZE.width / 2 - speed * middleSeconds(kind);
  const coins: Coin[] = [];
  let next = coinStartSeconds(kind, ARC_STEP_SECONDS);
  for (const point of path) {
    if (point.t < next) continue;
    next += ARC_STEP_SECONDS;
    coins.push({ x: takeoff + PLAYER_SIZE.width / 2 + speed * point.t, y: point.feet - PLAYER_SIZE.height / 2, taken: false, kind: 'candy' });
  }
  const landing = takeoff + speed * airSeconds(kind) + PLAYER_SIZE.width;
  return { coins, takeoff, landing };
}
