import { createSeededRandom, hashSeed, type RandomSource } from '../seeded-random';
import type { Course } from './course';
import { groundTopAt } from './ground';
import { CHECKPOINT_RATIOS, GIFT_BOX_RATIOS, GROUND_Y } from './physics';
import { BEE_ALTITUDE, ENEMY_DENSITY, ENEMY_DENSITY_STEP, ENEMY_KINDS, ENEMY_SPECS, type EnemyKind } from './enemy-specs';
import type { Enemy } from './enemies';
import type { RunnerStage } from './stages';

// 적 배치 (코스를 만들 때 한 번, 2026-12-20 18-5c). 스테이지 id를 시드로 해서 같은 스테이지는 늘 같다.
// 코스를 고르게 나눈 칸마다 하나씩, 장애물·물·선물 상자·깃발 근처는 피한다

const START_SECONDS = 3;
const END_CLEAR = 400;
const KEEP_AWAY = 90;

export function stageNumber(stage: RunnerStage): number {
  const match = /(\d+)$/.exec(stage.id);
  return match ? Number(match[1]) : 1;
}

function pickKind(random: RandomSource, number: number): EnemyKind {
  const kinds = ENEMY_KINDS.filter((kind) => ENEMY_SPECS[kind].from <= number);
  const total = kinds.reduce((sum, kind) => sum + ENEMY_SPECS[kind].weight, 0);
  let roll = random() * total;
  for (const kind of kinds) {
    roll -= ENEMY_SPECS[kind].weight;
    if (roll < 0) return kind;
  }
  return kinds[0];
}

// 땅 위 적이 설 수 있는 곳: 앞뒤로 땅이 있고 장애물·물·상자·깃발에서 떨어진 곳
export function clearSpot(course: Course, x: number, width: number, flying: boolean): boolean {
  const here = groundTopAt(course.ground, x);
  const end = groundTopAt(course.ground, x + width);
  if (!flying && (here === null || end === null || Math.abs(here - end) > 2)) return false;
  if (course.waters.some((water) => x + width > water.x - KEEP_AWAY && x < water.x + water.width + KEEP_AWAY)) return false;
  if (course.obstacles.some((obstacle) => x + width > obstacle.x - KEEP_AWAY && x < obstacle.x + obstacle.width + KEEP_AWAY)) {
    return false;
  }
  const marks = [...GIFT_BOX_RATIOS, ...CHECKPOINT_RATIOS].map((ratio) => course.length * ratio);
  return !marks.some((mark) => Math.abs(mark - x) < KEEP_AWAY * 2);
}

function makeEnemy(course: Course, kind: EnemyKind, x: number): Enemy {
  const spec = ENEMY_SPECS[kind];
  const ground = groundTopAt(course.ground, x + spec.width / 2) ?? GROUND_Y;
  const y = kind === 'bee' ? ground - BEE_ALTITUDE - spec.height : kind === 'bat' ? ground - 60 : ground - spec.height - (kind === 'gust' ? 4 : 0);
  return {
    kind, x, y, baseY: y, vx: -spec.speed, vy: 0, hp: spec.hp, state: 'waiting', timer: 0, hitTime: -10, spin: 0,
    phase: (x % 97) / 15,
  };
}

export function placeEnemies(course: Course, stage: RunnerStage): Enemy[] {
  const number = stageNumber(stage);
  const random = createSeededRandom(hashSeed(`${stage.id}-enemies`));
  const density = ENEMY_DENSITY + ENEMY_DENSITY_STEP * (number - 1);
  const count = Math.max(1, Math.round(stage.config.seconds * density));
  const start = stage.config.speed * START_SECONDS;
  const end = course.length - END_CLEAR;
  const slot = (end - start) / count;
  const enemies: Enemy[] = [];
  for (let i = 0; i < count; i++) {
    const kind = pickKind(random, number);
    const spec = ENEMY_SPECS[kind];
    const flying = kind === 'bee' || kind === 'bat';
    const from = start + slot * i + random() * slot * 0.6;
    // 칸 안에서 앞으로 가며 빈자리를 찾는다 (없으면 이 칸은 건너뜀)
    for (let x = from; x < start + slot * (i + 1); x += 10) {
      if (clearSpot(course, x, spec.width, flying)) {
        enemies.push(makeEnemy(course, kind, x));
        break;
      }
    }
  }
  return enemies;
}
