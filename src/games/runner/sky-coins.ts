import { airSeconds, arcCoins, feetAt, middleSeconds, type Placement } from './coin-paths';
import type { Coin } from './coins';
import type { PlannedJump } from './feature-shared';
import { DOUBLE_PRESS_SECONDS } from './trajectory';
import { GROUND_Y, PLAYER_SIZE } from './physics';

// 하늘 동전 (2026-12-17 모양 추가): 장애물 없는 곳에 떠 있는 동전. 세 가지 모양 중 하나로 나온다.
// - 아치: 한 번 / 2단 점프 길을 따라 늘어선 동전
// - 지그재그: 땅 높이 동전과 점프 꼭대기 동전이 번갈아 (뛰고 내려서기를 리듬 있게 되풀이해야 다 주움)
// - 하나씩: 높이가 제각각인 동전이 띄엄띄엄 하나씩 (동전마다 한 번 점프인지 2단 점프인지 골라 뛰어야 함)
// 모양마다 "이렇게 뛰면 다 주울 수 있는" 뛰는 계획을 함께 정해서, 그 계획대로 동전을 놓는다 (만점 가능).
// 하늘에 뜬 것은 체리(한 번 점프)·딸기(2단 점프), 지그재그의 땅 높이 것은 사탕이다

export type SkyShape = 'arc' | 'zigzag' | 'scatter';

// 뛰기 하나: 모양 시작부터 at초에 뛴다. dot: 뛴 뒤 몇 초 지점에 동전 하나 (null이면 뛴 길 전체에 아치)
type SkyBeat = { at: number; double: boolean; dot: number | null };

// 하늘 동전 모양 하나 (시간 단위). groundDots: 땅 높이 동전을 놓을 때(모양 시작부터 초)
export type SkyPattern = { shape: SkyShape; seconds: number; beats: SkyBeat[]; groundDots: number[] };

// 모양 고르는 비율 (아치 / 지그재그, 나머지는 하나씩)
const ARC_SHARE = 0.25;
const ZIGZAG_SHARE = 0.35;
// 지그재그: 꼭대기 동전 수, 내려서서 땅을 달리는 시간
const ZIGZAG_PEAKS = { min: 3, max: 4 };
const ZIGZAG_GROUND = { min: 0.22, max: 0.32 };
// 하나씩: 동전 수, 동전 사이 땅을 달리는 시간, 동전을 놓는 때(뛴 뒤 초: 올라가는 중 ~ 꼭대기 근처)
const SCATTER_COUNT = { min: 3, max: 4 };
const SCATTER_GROUND = { min: 0.25, max: 0.7 };
const SINGLE_DOT = { min: 0.1, max: 0.32 };
const DOUBLE_DOT = { min: DOUBLE_PRESS_SECONDS + 0.1, max: DOUBLE_PRESS_SECONDS + 0.27 };
// 땅 높이 동전 (서 있으면 닿는 높이)
const GROUND_DOT_Y = GROUND_Y - 18;

function between(random: () => number, range: { min: number; max: number }): number {
  return range.min + random() * (range.max - range.min);
}

function count(random: () => number, range: { min: number; max: number }): number {
  return range.min + Math.floor(random() * (range.max - range.min + 1));
}

function arcPattern(double: boolean): SkyPattern {
  const kind = double ? 'double' : 'single';
  return { shape: 'arc', seconds: airSeconds(kind), beats: [{ at: 0, double, dot: null }], groundDots: [] };
}

// 땅 동전 - 꼭대기 동전 - 땅 동전 - … (처음과 끝은 땅 동전)
function zigzagPattern(random: () => number, doubleShare: number): SkyPattern {
  const beats: SkyBeat[] = [];
  const groundDots: number[] = [];
  const peaks = count(random, ZIGZAG_PEAKS);
  let cursor = 0;
  for (let i = 0; i <= peaks; i++) {
    const ground = between(random, ZIGZAG_GROUND);
    groundDots.push(cursor + ground / 2);
    cursor += ground;
    if (i === peaks) break;
    // 뒤 코스일수록 꼭대기 하나가 2단 점프 높이로 솟기도 한다
    const double = random() < doubleShare / 2;
    const kind = double ? 'double' : 'single';
    beats.push({ at: cursor, double, dot: middleSeconds(kind) });
    cursor += airSeconds(kind);
  }
  return { shape: 'zigzag', seconds: cursor, beats, groundDots };
}

// 높이가 제각각인 동전이 띄엄띄엄
function scatterPattern(random: () => number, doubleShare: number): SkyPattern {
  const beats: SkyBeat[] = [];
  const total = count(random, SCATTER_COUNT);
  let cursor = 0;
  for (let i = 0; i < total; i++) {
    if (i > 0) cursor += between(random, SCATTER_GROUND);
    const double = random() < doubleShare;
    const dot = between(random, double ? DOUBLE_DOT : SINGLE_DOT);
    beats.push({ at: cursor, double, dot });
    cursor += airSeconds(double ? 'double' : 'single');
  }
  return { shape: 'scatter', seconds: cursor, beats, groundDots: [] };
}

// 하늘 동전 모양을 하나 뽑는다
export function createSkyPattern(random: () => number, doubleShare: number): SkyPattern {
  const roll = random();
  if (roll < ARC_SHARE) return arcPattern(random() < doubleShare);
  if (roll < ARC_SHARE + ZIGZAG_SHARE) return zigzagPattern(random, doubleShare);
  return scatterPattern(random, doubleShare);
}

// 모양을 코스에 놓는다: center = 모양 한가운데의 몸 가운데 코스 위치. 동전(GROUND_Y 기준 높이)과 뛰는 계획
export function placeSkyPattern(pattern: SkyPattern, center: number, speed: number): Placement & { jumps: PlannedJump[] } {
  const half = PLAYER_SIZE.width / 2;
  // 모양 시작 때 몸 가운데 위치
  const startCenter = center - (speed * pattern.seconds) / 2;
  const coins: Coin[] = [];
  const jumps: PlannedJump[] = [];
  for (const beat of pattern.beats) {
    const kind = beat.double ? 'double' : 'single';
    const takeoffCenter = startCenter + speed * beat.at;
    jumps.push({ x: takeoffCenter, double: beat.double });
    const treat = beat.double ? 'berry' : 'cherry';
    if (beat.dot === null) {
      for (const coin of arcCoins(takeoffCenter + speed * middleSeconds(kind), kind, speed).coins) coins.push({ ...coin, kind: treat });
    } else {
      coins.push({ x: takeoffCenter + speed * beat.dot, y: feetAt(kind, beat.dot) - PLAYER_SIZE.height / 2, taken: false, kind: treat });
    }
  }
  for (const at of pattern.groundDots) {
    coins.push({ x: startCenter + speed * at, y: GROUND_DOT_Y, taken: false, kind: 'candy' });
  }
  return {
    coins,
    takeoff: startCenter - half,
    landing: startCenter + speed * pattern.seconds + half,
    jumps,
  };
}
