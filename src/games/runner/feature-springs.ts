import type { Coin } from './coins';
import { between, type Feature } from './feature-shared';
import { GROUND_Y, PLAYER_SIZE, WALK_RATIO } from './physics';
import type { Cloud, Water } from './terrain';
import { flight, landingTime, type FlightPoint } from './trajectory';

// 스프링 물길 구간 (2026-12-21 사용자 요청, 비슷한 장르 게임의 바다 구간 참고): 땅이 끊기고 아래는 물.
// 물 위에 작은 스프링 발판이 줄지어 떠 있고, 밟으면 통통 튀어 다음 발판으로 건너간다. 마지막 발판은 건너편 땅으로 보낸다.
// 튀어 오른 길을 따라 체리가 포물선으로 놓인다(bonus: 솎아 내지 않음). 물고기는 발판 사이 물에서 enemy-plan이 놓는다.
// 높낮이 지형에서는 지금 땅 높이(level) 기준으로 통째로 옮긴다
//
// 발판은 작다 (2026-12-21 "발판이 왜 이렇게 커?"): ▶를 끝까지 누르면 발판 가운데에 내려서게 놓고,
// 일찍·늦게 뛰었으면 공중에서 ◀ ▶로 맞춘다. 길은 걷는 빠르기(코스 속도 × WALK_RATIO)로 계산한다

export type SpringSectionOptions = {
  // 발판 수 범위
  pads: { min: number; max: number };
};

// 스프링 발판 폭 (몸 폭 30보다 조금 넓게), 물 위 발판 윗면 (물 표면 GROUND_Y + 8보다 조금 위)
export const SPRING_PAD_WIDTH = 46;
const WATER_PAD_TOP = GROUND_Y - 6;
// 땅 끝에서 이만큼 앞에서 뛴 것으로 계산한다 (땅 끝 바로 앞까지 뛰어도 발판 안에 내려서게)
const TAKEOFF_BEFORE_EDGE = 22;

export function springPad(center: number, top: number): Cloud {
  return {
    x: center - SPRING_PAD_WIDTH / 2, width: SPRING_PAD_WIDTH, baseTop: top, moving: false, phase: 0,
    crumbleDelay: -1, crumbleTime: -1, drop: 0, dropSpeed: 0,
    stone: false, slide: 0, sink: false, sinkDepth: 0, submerged: false, spring: true, bounceTime: -10,
  };
}

// 튀어 오른 길을 따라 체리 포물선 (오르는 길·꼭대기·내리는 길, 0.2초마다)
export function springArcFruit(takeoff: number, path: FlightPoint[], air: number, walk: number): Coin[] {
  const fruit: Coin[] = [];
  for (const point of path) {
    if (point.t < 0.1 || point.t > air - 0.08) continue;
    if (Math.round(point.t * 120) % 24 !== 12) continue;
    fruit.push({ x: takeoff + walk * point.t, y: point.feet - PLAYER_SIZE.height / 2, taken: false, kind: 'cherry' });
  }
  return fruit;
}

export function shiftFeature(feature: Feature, level: number): Feature {
  const dy = level - GROUND_Y;
  for (const cloud of feature.clouds) cloud.baseTop += dy;
  for (const coin of feature.bonus ?? []) coin.y += dy;
  for (const coin of feature.coins) coin.y += dy;
  return feature;
}

export function createSpringSection(
  entry: number,
  speed: number,
  level: number,
  options: SpringSectionOptions,
  random: () => number
): Feature {
  const walk = speed * WALK_RATIO;
  const water: Water = { x: entry + TAKEOFF_BEFORE_EDGE, width: 0 };
  const bonus: Coin[] = [];
  const feature: Feature = {
    start: entry - 10, exit: entry, level, pieces: [], clouds: [], waters: [water], fish: [], coins: [], jumps: [], bonus,
  };
  const count = Math.floor(between(random, options.pads.min, options.pads.max + 1));
  // 첫 발판: 땅 끝에서 한 번 점프로 내려선다
  let landing = entry + walk * landingTime(flight('single', GROUND_Y), WATER_PAD_TOP);
  feature.jumps.push({ x: entry, double: false });
  for (let i = 0; i < count; i++) {
    feature.clouds.push(springPad(landing, WATER_PAD_TOP));
    // 발판에서 튀어 오른 길: 다음 발판(마지막이면 건너편 땅)까지
    const target = i === count - 1 ? GROUND_Y : WATER_PAD_TOP;
    const path = flight('spring', WATER_PAD_TOP);
    const air = landingTime(path, target);
    feature.jumps.push({ x: landing, double: false });
    bonus.push(...springArcFruit(landing, path, air, walk));
    landing += walk * air;
  }
  // 건너편 땅: 끝까지 누르고 온 자리보다 조금 앞에서 시작 (조금 짧게 튀어도 닿게)
  water.width = landing - 40 - water.x;
  feature.exit = landing + walk * 0.2;
  return shiftFeature(feature, level);
}
