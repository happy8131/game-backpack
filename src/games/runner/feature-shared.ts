import type { Coin } from './coins';
import type { Obstacle } from './course';
import type { GroundPiece } from './ground';
import { LEVEL_RANGE, PLAYER_SIZE } from './physics';
import type { Cloud, Water } from './terrain';
import { coinStartSeconds, type FlightKind, type FlightPoint } from './trajectory';

// 지형 구간 공통 (코스를 짤 때 JS 스레드에서, 2026-12-17 추가): 구름 구간·돌기둥 구간·계단·비탈이 함께 쓰는 모양과 도구

// 계획한 뛰기 (봇 확인용): 몸 가운데가 x에 오면 뛴다
export type PlannedJump = { x: number; double: boolean };

// 지형 구간 하나: 코스 위 시작·끝(이 사이에는 땅 위 동전 줄을 놓지 않음)과 끝난 뒤 땅 높이,
// start~exit 사이의 땅 조각(비어 있으면 앞 땅이 평지로 이어짐), 구름, 물, 물고기, 동전, 계획한 뛰기
export type Feature = {
  start: number;
  exit: number;
  level: number;
  pieces: GroundPiece[];
  clouds: Cloud[];
  waters: Water[];
  fish: Obstacle[];
  coins: Coin[];
  jumps: PlannedJump[];
  // 솎아 내지 않고 그대로 둘 간식 (스프링 물길 꼭대기 체리)
  bonus?: Coin[];
};

// 높낮이 지형 설정 (스테이지마다, stages.ts)
export type TerrainOptions = {
  // 묶음 대신 계단 / 비탈이 나올 확률
  steps: number;
  slopes: number;
  // 계단 최대 칸 수, 2단 점프가 필요한 높은 턱 비율
  stairs: number;
  tallShare: number;
  // 오르막 앞에 돌덩이가 굴러 내려올 확률
  boulder: number;
  // 돌기둥 구간 수, 구간 안 돌기둥 수, 돌기둥 대신 떠 있는 돌 발판 비율
  pillars: number;
  pillarCount: { min: number; max: number };
  ledge: number;
  // 돌기둥을 뛰는 타이밍 여유 배율 (구름 구간과 같은 값, 뒤 코스일수록 좁다)
  window: number;
};

// 동전: 뛴 길 위 간격(초), 발판 위 줄 간격과 높이
const ARC_STEP = 0.1;
const ROW_SPACING = 40;
const ROW_HEIGHT = 18;

export function emptyFeature(start: number, level: number): Feature {
  return { start, exit: start, level, pieces: [], clouds: [], waters: [], fish: [], coins: [], jumps: [] };
}

export function between(random: () => number, min: number, max: number): number {
  return min + random() * (max - min);
}

export function clampLevel(top: number): number {
  return Math.min(LEVEL_RANGE.max, Math.max(LEVEL_RANGE.min, top));
}

export function flatPiece(x: number, end: number, top: number, stone: boolean): GroundPiece {
  return { x, width: end - x, top0: top, top1: top, stone };
}

// takeoff(몸 가운데)에서 뛴 길을 따라 착지 직전까지 놓는 동전
export function arcCoins(takeoff: number, path: FlightPoint[], kind: FlightKind, landingSeconds: number, speed: number): Coin[] {
  const coins: Coin[] = [];
  let next = coinStartSeconds(kind, ARC_STEP);
  for (const point of path) {
    if (point.t >= landingSeconds - 0.02) break;
    if (point.t < next) continue;
    next += ARC_STEP;
    coins.push({ x: takeoff + speed * point.t, y: point.feet - PLAYER_SIZE.height / 2, taken: false, kind: 'candy' });
  }
  return coins;
}

// 발판·땅 위 한 줄 (from~to, topAt: 그 자리 윗면 높이)
export function rowCoins(from: number, to: number, topAt: (x: number) => number): Coin[] {
  const coins: Coin[] = [];
  for (let x = from; x < to; x += ROW_SPACING) coins.push({ x, y: topAt(x) - ROW_HEIGHT, taken: false, kind: 'candy' });
  return coins;
}

// 처음으로 발이 top보다 margin만큼 높이 올라가는 때 (못 올라가면 -1)
export function riseTime(path: FlightPoint[], top: number, margin: number): number {
  for (const point of path) if (point.feet <= top - margin) return point.t;
  return -1;
}
