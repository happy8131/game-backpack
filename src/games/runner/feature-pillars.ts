import { arcCoins, between, clampLevel, emptyFeature, flatPiece, rowCoins, type Feature, type TerrainOptions } from './feature-shared';
import { flight, landingTime } from './trajectory';

// 흙기둥 구간 (2026-12-17 추가): 땅이 끊기고 높이가 다른 흙기둥을 건너뛴다. 사이에 떠 있는 흙섬 발판도 섞인다.
// 틈에 빠지거나 틈 위 공중에서 더 높은 흙기둥 벽에 부딪히면 바로 실패(player.ts).
// 계획한 뛰는 자리 앞뒤로 여유를 두고 흙기둥을 놓아, 조금 일찍·늦게 뛰어도 내려설 수 있게 한다 (구름 구간과 같은 방식)

const EARLY_SECONDS = 0.14;
const LATE_SECONDS = 0.12;
const STAY_SECONDS = { min: 0.38, max: 0.65 };
// 2026-12-19: 2단 점프가 없어져 0 (예전 0.35)
const DOUBLE_SHARE = 0;
// 다음 흙기둥 높이 변화 (한 번 점프 / 2단 점프, 음수가 위)
const SINGLE_CHANGE = { min: -95, max: 70 };
const DOUBLE_CHANGE = { min: -170, max: 50 };
const LAST_CHANGE = { min: -60, max: 60 };

export function createPillars(entry: number, speed: number, level: number, options: TerrainOptions, random: () => number): Feature {
  const feature = emptyFeature(entry - speed * 0.4, level);
  feature.pieces.push(flatPiece(feature.start, entry + speed * LATE_SECONDS * options.window, level, false));
  const count = Math.floor(between(random, options.pillarCount.min, options.pillarCount.max + 1));
  let takeoff = entry;
  let top = level;
  for (let i = 0; i <= count; i++) {
    const last = i === count;
    const double = !last && random() < DOUBLE_SHARE;
    const change = last ? LAST_CHANGE : double ? DOUBLE_CHANGE : SINGLE_CHANGE;
    const target = clampLevel(top + between(random, change.min, change.max));
    const kind = double ? 'double' : 'single';
    const path = flight(kind, top);
    const land = landingTime(path, target);
    const landing = takeoff + speed * land;
    feature.jumps.push({ x: takeoff, double });
    feature.coins.push(...arcCoins(takeoff, path, kind, land, speed));
    const left = landing - speed * EARLY_SECONDS * options.window - 14;
    if (last) {
      feature.exit = landing + speed * 0.3;
      feature.pieces.push(flatPiece(left, feature.exit, target, false));
      feature.level = target;
      return feature;
    }
    const nextTakeoff = landing + speed * between(random, STAY_SECONDS.min, STAY_SECONDS.max);
    const right = nextTakeoff + speed * LATE_SECONDS * options.window;
    if (random() < options.ledge) {
      feature.clouds.push({
        x: left, width: right - left, baseTop: target, moving: false, phase: 0,
        crumbleDelay: -1, crumbleTime: -1, drop: 0, dropSpeed: 0, stone: true, slide: 0, sink: false, sinkDepth: 0, submerged: false, spring: false, bounceTime: -10,
      });
    } else {
      feature.pieces.push(flatPiece(left, right, target, true));
    }
    feature.coins.push(...rowCoins(landing + 30, nextTakeoff - 10, () => target));
    takeoff = nextTakeoff;
    top = target;
  }
  return feature;
}
