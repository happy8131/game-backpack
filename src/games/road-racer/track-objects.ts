import { laneXAt, medianHalfAt, type Road } from './course';
import { OBSTACLE_SIZES, TUMBLEWEED_SPEED_MAX, TUMBLEWEED_SPEED_MIN } from './physics';

// 코스 위 물체 (장애물·부스터 발판·부스터 캔): 코스마다 정한 양과 씨앗 값으로 판을 시작할 때 한 번 놓는다.
// 씨앗이 같으면 늘 같은 자리라서 같은 코스는 매번 같다 (AI도 같은 길을 익힌다, 18-4c)

export type ObstacleKind = keyof typeof OBSTACLE_SIZES;

export type Obstacle = {
  kind: ObstacleKind;
  x: number;
  d: number;
  // 고깔·회전초가 튕겨 나가는 중이면 true (더는 부딪히지 않음)
  knocked: boolean;
  // 옆 빠르기: 튕겨 나갈 때, 회전초는 구를 때
  vx: number;
  // 튕겨 나간 뒤 흐른 시간 (그림에서 사라짐)
  flyTime: number;
};

export type BoostPad = { x: number; d: number };
export type BoostCan = { x: number; d: number; taken: boolean };

// 코스의 물체 양: 몇 거리마다 하나꼴인지 (0이면 없음)
export type TrafficConfig = {
  seed: number;
  // 장애물 사이 거리 (작을수록 촘촘)
  obstacleGap: number;
  // 장애물 종류별 비율 (회전초는 사막 구간만)
  weights: { cone: number; oil: number; truck: number; tumbleweed?: number };
  // 갈림길 빠른 길의 장애물 간격 (갈림길이 있는 코스만)
  forkGap?: number;
  // 고깔이 두 개 나란히 나올 확률 (한 칸은 늘 비워 둔다)
  pairChance: number;
  padGap: number;
  canGap: number;
};

// 같은 씨앗이면 같은 수열 (mulberry32)
function makeRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 출발 직후와 결승 직전은 비워 둔다
const START_CLEAR = 700;
const FINISH_CLEAR = 400;
// 도로를 세 줄(왼쪽·가운데·오른쪽, 0·1·2)로 보고 물체를 줄 가운데에 놓는다 (갈림길 밖)
const LANES = [0, 1, 2] as const;

function laneX(road: Road, d: number, lane: number): number {
  return laneXAt(road, d, lane);
}

function pickKind(random: () => number, weights: TrafficConfig['weights']): ObstacleKind {
  const tumbleweed = weights.tumbleweed ?? 0;
  const total = weights.cone + weights.oil + weights.truck + tumbleweed;
  let roll = random() * total;
  if ((roll -= weights.cone) < 0) return 'cone';
  if ((roll -= weights.oil) < 0) return 'oil';
  if ((roll -= tumbleweed) < 0) return 'tumbleweed';
  return 'truck';
}

function makeObstacle(kind: ObstacleKind, x: number, d: number, random?: () => number): Obstacle {
  // 회전초는 놓을 때 정한 빠르기와 방향으로 굴러간다
  const roll =
    kind === 'tumbleweed' && random
      ? (random() < 0.5 ? -1 : 1) * (TUMBLEWEED_SPEED_MIN + random() * (TUMBLEWEED_SPEED_MAX - TUMBLEWEED_SPEED_MIN))
      : 0;
  return { kind, x, d, knocked: false, vx: roll, flyTime: 0 };
}

// 갈림길 근처(섬이 있는 곳)인지: 보통 장애물·캔은 여기 안 놓는다
function nearFork(road: Road, d: number): boolean {
  return road.forks.some((fork) => d > fork.start - 400 && d < fork.end + 300) || medianHalfAt(road, d) > 0;
}

// 갈림길 빠른 길: 갈래 안쪽·바깥쪽을 번갈아 고깔·기름을 촘촘히, 끝쪽에 부스터 발판 (편한 길은 비워 둔다)
function placeForkObstacles(road: Road, gap: number, random: () => number, obstacles: Obstacle[], pads: BoostPad[]): void {
  for (const fork of road.forks) {
    let side = random() < 0.5 ? 0 : 1;
    let d = fork.start + 60;
    for (; d < fork.end - 200; d += gap * (0.85 + random() * 0.3)) {
      const lane = (fork.risky < 0 ? 0 : 2) + side;
      const kind: ObstacleKind = random() < 0.6 ? 'cone' : 'oil';
      obstacles.push(makeObstacle(kind, laneXAt(road, d, lane), d));
      side = 1 - side;
    }
    const padLane = (fork.risky < 0 ? 0 : 2) + side;
    pads.push({ x: laneXAt(road, d, padLane), d });
  }
}

export function placeTrackObjects(
  road: Road,
  traffic: TrafficConfig
): { obstacles: Obstacle[]; pads: BoostPad[]; cans: BoostCan[] } {
  const random = makeRandom(traffic.seed);
  const end = road.length - FINISH_CLEAR;
  const obstacles: Obstacle[] = [];
  const pads: BoostPad[] = [];
  const cans: BoostCan[] = [];
  if (traffic.obstacleGap > 0) {
    let lastLane = 99;
    for (let d = START_CLEAR; d < end; d += traffic.obstacleGap * (0.7 + random() * 0.6)) {
      if (nearFork(road, d)) continue;
      const kind = pickKind(random, traffic.weights);
      // 바로 앞 장애물과 같은 줄은 피해서 지그재그로 피하게 한다
      let lane: number = LANES[Math.floor(random() * 3)];
      if (lane === lastLane) lane = (lane + 1 + Math.floor(random() * 2)) % 3;
      lastLane = lane;
      obstacles.push(makeObstacle(kind, laneX(road, d, lane), d, random));
      if (kind === 'cone' && random() < traffic.pairChance) {
        const other = LANES.filter((item) => item !== lane)[Math.floor(random() * 2)];
        obstacles.push(makeObstacle('cone', laneX(road, d, other), d));
      }
    }
  }
  if (road.forks.length > 0) placeForkObstacles(road, traffic.forkGap ?? 150, random, obstacles, pads);
  // 부스터 발판과 캔은 장애물과 겹치지 않게 장애물 사이 거리에 놓는다
  const blocked = (d: number, x: number) =>
    obstacles.some((item) => Math.abs(item.d - d) < 90 && Math.abs(item.x - x) < 40);
  const placeFree = (gap: number, add: (x: number, d: number) => void) => {
    if (gap <= 0) return;
    for (let d = START_CLEAR + gap / 2; d < end; d += gap * (0.8 + random() * 0.4)) {
      const start = Math.floor(random() * 3);
      if (nearFork(road, d)) continue;
      for (let tries = 0; tries < 3; tries += 1) {
        const x = laneX(road, d, LANES[(start + tries) % 3]);
        if (!blocked(d, x)) {
          add(x, d);
          break;
        }
      }
    }
  };
  placeFree(traffic.padGap, (x, d) => pads.push({ x, d }));
  placeFree(traffic.canGap, (x, d) => cans.push({ x, d, taken: false }));
  return { obstacles, pads, cans };
}
