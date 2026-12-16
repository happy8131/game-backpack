import { arcCoins, between, emptyFeature, flatPiece, riseTime, rowCoins, type Feature, type TerrainOptions } from './feature-shared';
import { GRAVITY, LEVEL_RANGE, PLAYER_SIZE } from './physics';
import { flight, landingTime } from './trajectory';

// 계단 (2026-12-17 추가): 1~stairs칸.
// - 올라가는 턱: 뛰어서 오른다 (높은 턱은 2단 점프). 못 넘고 벽에 부딪히면 하트 1개를 잃고 턱 위로 올라간다(player.ts)
// - 내려가는 턱: 그냥 달려 나가 떨어진다
// 올라가는 턱은 "앞쪽 끝이 벽을 지날 때 이미 턱보다 높고, 내려설 때 몸 가운데가 턱 위"인 뛰는 범위의 한가운데를 계획한다

const HALF_BODY = PLAYER_SIZE.width / 2;
// 턱 높이 범위: 낮은 턱(한 번 점프), 높은 턱(2단 점프), 내려가는 턱
const LOW_RISE = { min: 36, max: 80 };
const TALL_RISE = { min: 130, max: 175 };
const DROP = { min: 40, max: 130 };
// 턱 위(디딤판)에 머무는 시간(초)
const TREAD_SECONDS = { min: 0.4, max: 0.7 };
// 구간 앞뒤로 비워 두는 시간(초)
const LEAD_SECONDS = 0.35;
const EXIT_SECONDS = 0.3;

function stepCount(options: TerrainOptions, random: () => number): number {
  return 1 + Math.floor(random() * options.stairs);
}

function createStepsUp(entry: number, speed: number, level: number, options: TerrainOptions, random: () => number): Feature {
  const feature = emptyFeature(entry - speed * LEAD_SECONDS, level);
  const count = stepCount(options, random);
  let pieceStart = feature.start;
  let takeoff = entry;
  let top = level;
  for (let i = 0; i < count; i++) {
    const room = top - LEVEL_RANGE.min;
    const tall = random() < options.tallShare && room >= TALL_RISE.min;
    const range = tall ? TALL_RISE : LOW_RISE;
    const rise = Math.min(room, between(random, range.min, range.max));
    if (rise < LOW_RISE.min) break;
    const target = top - rise;
    const kind = tall ? 'double' : 'single';
    const path = flight(kind, top);
    const clear = riseTime(path, target, 4);
    const land = landingTime(path, target);
    // 벽: 뛰는 범위 [벽 + 4 - v·착지, 벽 - 몸 절반 - v·넘는 때]의 가운데가 takeoff가 되는 자리
    const wall = takeoff + (HALF_BODY - 4 + speed * (clear + land)) / 2;
    feature.pieces.push(flatPiece(pieceStart, wall, top, false));
    feature.jumps.push({ x: takeoff, double: tall });
    feature.coins.push(...arcCoins(takeoff, path, kind, land, speed));
    const landing = takeoff + speed * land;
    const nextTakeoff = landing + speed * between(random, TREAD_SECONDS.min, TREAD_SECONDS.max);
    if (i < count - 1) feature.coins.push(...rowCoins(landing + 30, nextTakeoff - 10, () => target));
    pieceStart = wall;
    top = target;
    takeoff = nextTakeoff;
    feature.exit = landing + speed * EXIT_SECONDS;
  }
  if (feature.pieces.length === 0) return feature;
  feature.pieces.push(flatPiece(pieceStart, feature.exit, top, false));
  feature.level = top;
  return feature;
}

function createStepsDown(entry: number, speed: number, level: number, options: TerrainOptions, random: () => number): Feature {
  const feature = emptyFeature(entry - speed * 0.1, level);
  const count = stepCount(options, random);
  let pieceStart = feature.start;
  let edge = entry;
  let top = level;
  for (let i = 0; i < count; i++) {
    const drop = Math.min(LEVEL_RANGE.max - top, between(random, DROP.min, DROP.max));
    if (drop < DROP.min) break;
    feature.pieces.push(flatPiece(pieceStart, edge, top, false));
    // 끝에서 달려 나가 떨어지는 길을 따라 동전
    const fallSeconds = Math.sqrt((2 * drop) / GRAVITY);
    for (let t = 0.08; t < fallSeconds; t += 0.08) {
      feature.coins.push({ x: edge + speed * t, y: top + 0.5 * GRAVITY * t * t - PLAYER_SIZE.height / 2, taken: false, kind: 'candy' });
    }
    const landing = edge + speed * fallSeconds;
    top += drop;
    const nextEdge = landing + speed * between(random, TREAD_SECONDS.min, TREAD_SECONDS.max);
    const target = top;
    if (i < count - 1) feature.coins.push(...rowCoins(landing + 30, nextEdge - 10, () => target));
    pieceStart = edge;
    edge = nextEdge;
    feature.exit = landing + speed * EXIT_SECONDS;
  }
  if (feature.pieces.length === 0) return feature;
  feature.pieces.push(flatPiece(pieceStart, feature.exit, top, false));
  feature.level = top;
  return feature;
}

export function createSteps(
  entry: number,
  speed: number,
  level: number,
  up: boolean,
  options: TerrainOptions,
  random: () => number
): Feature {
  return up ? createStepsUp(entry, speed, level, options, random) : createStepsDown(entry, speed, level, options, random);
}
