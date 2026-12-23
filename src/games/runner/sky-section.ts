import type { Obstacle } from './course';
import { arcCoins, between, rowCoins, type Feature } from './feature-shared';
import { makeObstacle } from './obstacle-factory';
import { CLOUD_SLIDE, FISH_GRAVITY, GROUND_Y, HIPPO_ABOVE_WATER, OBSTACLE_SIZES, PLAYER_SIZE, WALK_RATIO } from './physics';
import type { Water } from './terrain';
import { feetAt, flight, landingTime } from './trajectory';

// 구름 점프 구간 만들기 (2026-12-17 추가): 땅이 끊기고 아래는 물. 높이가 다른 구름을 밟고 건넌 뒤 다시 땅에 내려선다.
// 물에 빠지면 바로 실패. 물고기는 구름 사이에서 튀어 올라 한 번 점프 길을 막는다(2단 점프로 넘음).
// 위아래로 움직이는 구름, 밟으면 잠시 뒤 무너지는 구름이 섞인다.
// 계획한 뛰는 자리(jumps) 앞뒤로 여유를 두고 구름을 놓아, 조금 일찍·늦게 뛰어도 내려설 수 있게 한다.
// 높낮이 지형(2026-12-17)에서는 지금 땅 높이(level) 기준으로 통째로 옮긴다

export type SectionOptions = {
  // 구름 수 범위, 물고기·움직이는 구름·무너지는 구름이 나올 확률
  clouds: { min: number; max: number };
  fish: number;
  moving: number;
  crumble: number;
  // 움직이는 구름 중 좌우로 움직이는 비율, 타면 가라앉는 하마가 나올 확률 (2026-12-20 18-5d)
  slide: number;
  hippo: number;
  // 뛰는 타이밍 여유 배율 (1 = EARLY·LATE 그대로, 뒤 코스일수록 좁다)
  window: number;
};

// 계획보다 이만큼 일찍 뛰어도 / 이만큼 늦게까지(구름 끝) 뛸 수 있게 (초)
// 2026-12-21 "구름다리도 너무 커": 0.14·0.12 → 0.1·0.07 (구름 폭 약 70~110)
// 2026-12-23 "구름다리 살짝 줄여": 늦게 0.07 → 0.06
const EARLY_SECONDS = 0.1;
const LATE_SECONDS = 0.06;
// 구름 위에 머무는 시간 범위(초), 2단 점프로 뛰는 비율 (물고기 없을 때)
// 2026-12-21: 0.38~0.7 → 0.1~0.24 (구름을 작게). 2026-12-23 살짝 더 작게 0.07~0.19, 하마도 0.38~0.55 → 0.3~0.44
const STAY_SECONDS = { min: 0.07, max: 0.19 };
const HIPPO_STAY_SECONDS = { min: 0.3, max: 0.44 };
// 2026-12-19: 2단 점프가 없어져 0 (예전 0.3)
const DOUBLE_SHARE = 0;
// 구름 높이 범위 (발이 닿는 윗면, 화면 좌표)
const TOP_RANGE = { min: GROUND_Y - 170, max: GROUND_Y - 40 };
// 움직이는 구름 앞뒤로 더 둘 여유 (초)
const MOVING_MARGIN_SECONDS = 0.1;
// 물고기: 뛴 뒤 이 시간에 몸과 같은 자리를 지나며 가장 높이 오른다
const FISH_MEET_SECONDS = 0.55;
const FISH_WAIT_TOP = GROUND_Y + 40;
const HALF_BODY = PLAYER_SIZE.width / 2;

function clampTop(top: number): number {
  return Math.min(TOP_RANGE.max, Math.max(TOP_RANGE.min, top));
}

// 물고기 하나: 계획한 한 번 점프 길을 몸 높이에서 막도록 FISH_MEET_SECONDS에 가장 높이 오른다
function makeFish(takeoff: number, fromTop: number, speed: number): Obstacle {
  const single = flight('single', fromTop);
  const singleFeet = feetAt(single, FISH_MEET_SECONDS);
  const peakTop = singleFeet - PLAYER_SIZE.height + 10;
  const rise = FISH_WAIT_TOP - peakTop;
  const launch = Math.sqrt(2 * FISH_GRAVITY * rise);
  const riseSeconds = launch / FISH_GRAVITY;
  const width = OBSTACLE_SIZES.fish.width;
  const fish = makeObstacle('fish', takeoff + speed * FISH_MEET_SECONDS - width / 2, speed);
  fish.launch = launch;
  // 달린 거리(몸 왼쪽 끝) 기준으로 튀어 오르기 시작하는 곳
  fish.trigger = takeoff - HALF_BODY + speed * (FISH_MEET_SECONDS - riseSeconds);
  return fish;
}

// 높이를 지금 땅 높이로 옮긴다 (GROUND_Y 기준으로 짠 뒤)
function shiftToLevel(feature: Feature, level: number): Feature {
  const dy = level - GROUND_Y;
  if (dy === 0) return feature;
  for (const cloud of feature.clouds) cloud.baseTop += dy;
  for (const fish of feature.fish) fish.y += dy;
  for (const coin of feature.coins) coin.y += dy;
  return feature;
}

// entry: 첫 뛰기를 계획한 곳 (몸 가운데 코스 위치). 땅 끝은 그보다 LATE_SECONDS 뒤. 물 아래 땅은 앞 땅이 이어진다
export function createSkySection(entry: number, courseSpeed: number, level: number, options: SectionOptions, random: () => number): Feature {
  // 사람이 실제로 걷는 빠르기로 길을 계산한다 (2026-12-21: 구름을 작게 줄이며 바꿈)
  const speed = courseSpeed * WALK_RATIO;
  const water: Water = { x: entry + speed * LATE_SECONDS * options.window, width: 0 };
  const feature: Feature = {
    start: entry - 10, exit: entry, level, pieces: [], clouds: [], waters: [water], fish: [], coins: [], jumps: [],
  };
  const { clouds, fish, coins, jumps } = feature;
  const count = Math.floor(between(random, options.clouds.min, options.clouds.max + 1));
  let takeoff = entry;
  let top = GROUND_Y;
  let previousMoving = false;
  for (let i = 0; i <= count; i++) {
    const last = i === count;
    const withFish = !last && random() < options.fish;
    const double = withFish || random() < DOUBLE_SHARE;
    // 하마는 물 위에 떠 있어서 낮다 (이어서 하마가 두 번 나오지 않게)
    const hippo = !last && !withFish && top !== GROUND_Y - HIPPO_ABOVE_WATER && random() < options.hippo;
    const target = last
      ? GROUND_Y
      : hippo
        ? GROUND_Y - HIPPO_ABOVE_WATER
        : clampTop(double ? top + between(random, -150, 40) : top + between(random, -75, 70));
    const path = flight(double ? 'double' : 'single', top);
    const landingSeconds = landingTime(path, target);
    const landing = takeoff + speed * landingSeconds;
    jumps.push({ x: takeoff, double });
    coins.push(...arcCoins(takeoff, path, double ? 'double' : 'single', landingSeconds, speed));
    if (withFish) fish.push(makeFish(takeoff, top, speed));
    const margin = previousMoving ? speed * MOVING_MARGIN_SECONDS : 0;
    if (last) {
      water.width = landing - speed * EARLY_SECONDS * options.window - 14 - margin - water.x;
      feature.exit = landing + speed * 0.2;
      return shiftToLevel(feature, level);
    }
    const moving = !hippo && random() < options.moving;
    const slide = moving && random() < options.slide;
    const crumble = !moving && !hippo && random() < options.crumble;
    const ownMargin = margin + (moving ? speed * MOVING_MARGIN_SECONDS : 0);
    const stayRange = hippo ? HIPPO_STAY_SECONDS : STAY_SECONDS;
    const stay = between(random, stayRange.min, stayRange.max);
    const nextTakeoff = landing + speed * stay;
    const left = landing - speed * EARLY_SECONDS * options.window - 10 - ownMargin;
    const right = nextTakeoff + speed * LATE_SECONDS * options.window + (moving ? speed * MOVING_MARGIN_SECONDS : 0);
    clouds.push({
      x: left,
      width: right - left,
      baseTop: target,
      // 좌우로 움직이는 발판은 위아래로는 안 움직인다
      moving: moving && !slide,
      phase: random() * Math.PI * 2,
      // 계획보다 조금 더 머물러도 되지만 끝까지 버티면 무너진다
      crumbleDelay: crumble ? stay + 0.18 : -1,
      crumbleTime: -1,
      drop: 0,
      dropSpeed: 0,
      stone: false,
      slide: slide ? CLOUD_SLIDE : 0,
      sink: hippo,
      sinkDepth: 0,
      submerged: false,
      spring: false,
      bounceTime: -10,
    });
    coins.push(...rowCoins(landing + 30, nextTakeoff - 10, () => target));
    takeoff = nextTakeoff;
    top = target;
    previousMoving = moving;
  }
  // 반복문 안에서 항상 돌아간다 (마지막 착지)
  feature.exit = takeoff;
  return shiftToLevel(feature, level);
}
