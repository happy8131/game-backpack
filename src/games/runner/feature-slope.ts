import { between, emptyFeature, rowCoins, type Feature } from './feature-shared';
import { pieceTop } from './ground';
import { LEVEL_RANGE } from './physics';

// 오르막·내리막 (2026-12-17 추가): 비스듬한 땅. 오르막은 느리게, 내리막은 빠르게 달린다(ground.ts).
// 비탈 위에는 장애물을 놓지 않고 땅을 따라 동전 줄을 놓는다. 오르막 앞에는 돌덩이가 굴러 내려오기도 한다(course.ts)

const RISE = { min: 70, max: 170 };
// 기울기 (높이 / 길이): 턱 벽 판정(STEP_TOLERANCE)에 걸리지 않을 만큼 완만하게
const GRADE = { min: 0.3, max: 0.55 };
const MIN_RISE = 40;

export function createSlope(entry: number, speed: number, level: number, up: boolean, random: () => number): Feature {
  const feature = emptyFeature(entry - 10, level);
  const room = up ? level - LEVEL_RANGE.min : LEVEL_RANGE.max - level;
  const rise = Math.min(room, between(random, RISE.min, RISE.max));
  if (rise < MIN_RISE) return feature;
  const run = rise / between(random, GRADE.min, GRADE.max);
  const target = up ? level - rise : level + rise;
  const piece = { x: entry, width: run, top0: level, top1: target, stone: false };
  feature.pieces.push(piece);
  feature.coins.push(...rowCoins(entry + 24, entry + run - 12, (x) => pieceTop(piece, x)));
  feature.exit = entry + run + speed * 0.15;
  feature.pieces.push({ x: entry + run, width: feature.exit - entry - run, top0: target, top1: target, stone: false });
  feature.level = target;
  return feature;
}
