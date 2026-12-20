import { createSeededRandom, hashSeed } from '../seeded-random';
import type { Placement } from './coin-paths';
import { addExtraFruit, addSpringFruit, placeCoins, springApexFruit, thinTreats, type Coin } from './coins';
import { stageNumber } from './enemy-plan';
import type { Feature, PlannedJump } from './feature-shared';
import { chooseUp, createFeature, sectionOrder, type FeatureKind } from './features';
import { groundTopAt, type GroundPiece } from './ground';
import { courseXForMeeting } from './meeting';
import { makeObstacle } from './obstacle-factory';
import { courseLengthFor, speedAt } from './pace';
import { ACTION_HALF_SECONDS, COMBOS } from './patterns';
import {
  EXTRA_FRUIT_COUNT,
  EXTRA_FRUIT_FROM,
  GROUND_Y,
  SPRING_FLIGHT_SECONDS,
  TREAT_SPACING_SECONDS,
  type ObstacleKind,
} from './physics';
import { createSkyPattern, placeSkyPattern, type SkyPattern } from './sky-coins';
import type { RunnerConfig, RunnerStage } from './stages';
import type { Cloud, Water } from './terrain';

// 코스 만들기: 스테이지 설정으로 땅 모양·장애물·동전 배치를 정한다 (같은 스테이지는 늘 같은 배치).
// 쉬는 시간·조합 규칙은 patterns.ts, 속도 변화는 pace.ts, 만나는 곳 계산은 meeting.ts,
// 지형 구간(구름·흙기둥·계단·비탈)은 features.ts. 장애물은 평평한 땅에만 놓고 그 땅 높이에 맞춘다

export type Obstacle = {
  kind: ObstacleKind;
  // 코스 시작점에서 장애물 왼쪽 끝까지 거리 (움직이는 장애물은 매 프레임 줄어든다), 위쪽 끝 높이(화면 좌표).
  // 배열은 달리는 사람과 만나는 순서대로 (다가오는 장애물은 x 순서와 다를 수 있음)
  x: number;
  y: number;
  width: number;
  height: number;
  // 다가오는 속도(통·새, 나머지는 0)와 이미 움직이기 시작했는지
  speed: number;
  moving: boolean;
  // 이미 부딪힌 장애물 (같은 장애물에 두 번 다치지 않게)
  hit: boolean;
  // 동전을 2단 점프 높이에 놓았는지 (한 번 점프로 넘는 장애물의 변칙: 더 높이 뛰어야 다 주움)
  highCoins: boolean;
  // 물고기만: 튀어 오르기 시작하는 달린 거리, 튀어 오르는 속도, 지금 세로 속도
  trigger: number;
  launch: number;
  vy: number;
};

// 장애물 없는 곳의 하늘 동전 (뛰어야만 주울 수 있음). meet: 몸 가운데가 동전 길 한가운데를 지나는 코스 위치
export type Course = {
  // 결승선까지 거리
  length: number;
  // 땅 모양 (높낮이, 흙기둥 사이 틈)
  ground: GroundPiece[];
  obstacles: Obstacle[];
  // 하늘 동전을 모두 줍는 뛰는 계획 (봇 확인용)
  skyJumps: PlannedJump[];
  // 구름 구간: 물(땅 없음)과 구름(흙섬 발판 포함), 지형 구간 안 계획한 뛰기(봇 확인용)
  waters: Water[];
  clouds: Cloud[];
  sectionJumps: PlannedJump[];
  coins: Coin[];
};

// 시작하고 처음 장애물을 만날 때까지, 마지막 장애물 뒤 결승선까지 비워 두는 시간(초)
const START_CLEAR_SECONDS = 2;
const FINISH_CLEAR_SECONDS = 1.2;

// 2단 점프 높이로 동전을 올릴 수 있는 장애물 (한 번 점프로 넘는 땅 위 장애물)
const HIGH_COIN_KINDS: readonly ObstacleKind[] = ['crate', 'wide', 'barrel', 'spikes', 'pit'];

// 하늘 과일이 이만큼(초) 안 나왔으면 다음 묶음 앞에 꼭 붙인다 (코스마다 과일이 고르게 나오게)
// 2026-12-21 가로 화면 난이도: 7 → 14 (간식을 솎아내서 하늘 과일 구간이 거의 빈 땅이 됐다. 그 자리를 장애물로 채움)
const SKY_EVERY_SECONDS = 14;

// 결승선 뒤로 이어 둘 평지 길이 (결승선을 지나서도 달린다)
const AFTER_FINISH = 3000;

// 코스를 이루는 한 칸: 장애물 / 하늘 동전 (아치·지그재그·하나씩) / 지형 구간
type Item = { kind: ObstacleKind; high: boolean } | { sky: SkyPattern } | { feature: FeatureKind };

// 한 칸을 피하거나(주우러) 뛰는 데 드는 시간의 절반 (지형 구간은 시작·끝 자리를 따로 정하므로 0)
function itemHalf(item: Item): number {
  if ('feature' in item) return 0;
  if ('sky' in item) return item.sky.seconds / 2;
  return item.high ? ACTION_HALF_SECONDS.tall : ACTION_HALF_SECONDS[item.kind];
}

// 이번에 놓을 묶음: 정해 둔 자리의 구름·흙기둥 구간 / 계단 / 비탈(오르막 앞에 가끔 돌덩이) /
// 조합 패턴(붙어서 나옴) 또는 장애물 하나. 계단·비탈과 장애물 묶음 앞에는 가끔 하늘 동전이 붙는다
// (skyDue: 한동안 안 나왔으면 꼭 붙인다).
// 한 번 점프로 넘는 장애물은 가끔 동전을 2단 점프 높이에 올린다
function pickGroup(
  config: RunnerConfig,
  random: () => number,
  sectionDue: FeatureKind | null,
  skyDue: boolean,
  level: number
): Item[] {
  const { kinds, combo, sky, terrain } = config;
  if (sectionDue !== null) return [{ feature: sectionDue }];
  const roll = random();
  if (roll < terrain.steps + terrain.slopes) {
    const up = chooseUp(level, random);
    const items: Item[] =
      roll < terrain.steps
        ? [{ feature: up ? 'stepUp' : 'stepDown' }]
        : up && random() < terrain.boulder
          ? [{ kind: 'boulder', high: false }, { feature: 'slopeUp' }]
          : [{ feature: up ? 'slopeUp' : 'slopeDown' }];
    // 계단·비탈을 지나자마자 장애물이 붙어 나오기도 한다 (조합 확률). 앞에 하늘 동전이 붙기도 한다
    if (random() < combo.chance) items.push({ kind: kinds[Math.floor(random() * kinds.length)], high: false });
    if (skyDue || random() < sky.chance) items.unshift({ sky: createSkyPattern(random, sky.doubleShare) });
    return items;
  }
  let kindsInGroup: readonly ObstacleKind[] = [kinds[Math.floor(random() * kinds.length)]];
  if (random() < combo.chance) {
    const usable = COMBOS.filter((group) => group.every((kind) => kinds.includes(kind)));
    if (usable.length > 0) kindsInGroup = usable[Math.floor(random() * usable.length)];
  }
  const items: Item[] = kindsInGroup.map((kind) => ({
    kind,
    high: HIGH_COIN_KINDS.includes(kind) && random() < sky.high,
  }));
  if (skyDue || random() < sky.chance) items.unshift({ sky: createSkyPattern(random, sky.doubleShare) });
  return items;
}

// 스프링 아래에 놓을 장애물: 이 코스에 나오는 것 중 넓은 것 (가시 바닥 > 구덩이 > 넓은 상자).
// 넓은 구덩이·긴 가시는 스프링으로 떠 있는 길보다 넓어서 쓰지 않는다
function springPayloadKind(kinds: readonly ObstacleKind[]): ObstacleKind {
  if (kinds.includes('spikes')) return 'spikes';
  if (kinds.includes('pit')) return 'pit';
  return 'wide';
}

// 코스를 짠다: 달리는 사람과 만나는 곳(meeting 좌표)을 차례로 정한다.
// 두 칸 사이 = 앞 칸을 피하는 시간의 뒤쪽 절반 + 다음 칸의 앞쪽 절반 + 쉬는 시간
// (묶음 사이는 gap, 조합 안은 combo.gap). 그다음 장애물을 놓을 자리로 바꾼다.
// 땅은 평지로 이어 가다가 지형 구간이 나오면 그 조각을 붙이고, 높이(level)가 바뀐다
export function createCourse(stage: RunnerStage): Course {
  const { config } = stage;
  const random = createSeededRandom(hashSeed(stage.id));
  const length = courseLengthFor(config);
  const speedOf = (distance: number) => speedAt(config.speed, config.ramp, length, distance);
  const lastMeet = length - config.speed * FINISH_CLEAR_SECONDS;

  const ground: GroundPiece[] = [];
  const obstacles: Obstacle[] = [];
  const skyJumps: PlannedJump[] = [];
  const skyPlacements: Placement[] = [];
  const waters: Water[] = [];
  const clouds: Cloud[] = [];
  const sectionJumps: PlannedJump[] = [];
  const extraCoins: Coin[] = [];
  // 솎아 내지 않을 간식 (스프링 물길 꼭대기 체리)
  const bonusCoins: Coin[] = [];
  const featureSpans: { start: number; end: number }[] = [];
  let level = GROUND_Y;
  // 아직 조각으로 만들지 않은 평지의 시작
  let flatFrom = 0;
  let meet = config.speed * START_CLEAR_SECONDS;
  let previous: Item | null = null;
  // 마지막 하늘 과일 자리
  let lastSky = 0;
  // 구름·흙기둥 구간은 코스를 고르게 나눈 자리마다 하나씩 (처음·끝은 땅)
  const order = sectionOrder(config.sections.count, config.terrain.pillars, config.sections.springs.count, config.sections.cloudSprings.count);
  const sectionEvery = lastMeet / (order.length + 1.3);
  let sectionsPlaced = 0;

  // 평지를 x까지 잇는다
  const fillFlat = (x: number) => {
    if (x > flatFrom) ground.push({ x: flatFrom, width: x - flatFrom, top0: level, top1: level, stone: false });
    flatFrom = Math.max(flatFrom, x);
  };
  // 지형 구간의 땅 조각을 붙인다 (앞 땅과 겹치는 앞부분은 잘라 냄)
  const addPieces = (feature: Feature) => {
    if (feature.pieces.length === 0) return;
    fillFlat(feature.pieces[0].x);
    for (const piece of feature.pieces) {
      const cut = Math.max(0, flatFrom - piece.x);
      if (piece.width - cut <= 0) continue;
      const top0 = piece.top0 + ((piece.top1 - piece.top0) * cut) / piece.width;
      ground.push({ ...piece, x: piece.x + cut, width: piece.width - cut, top0 });
      flatFrom = piece.x + piece.width;
    }
  };

  for (;;) {
    const sectionDue = sectionsPlaced < order.length && meet >= sectionEvery * (sectionsPlaced + 1) ? order[sectionsPlaced] : null;
    const skyDue = meet - lastSky > speedOf(meet) * SKY_EVERY_SECONDS;
    const group = pickGroup(config, random, sectionDue, skyDue, level);
    const restSeconds = config.gap.min + random() * (config.gap.max - config.gap.min);
    const placedObstacles: Obstacle[] = [];
    const placedSky: Placement[] = [];
    const placedSkyJumps: PlannedJump[] = [];
    let placedFeature: Feature | null = null;
    let groupMeet = meet;
    // 묶음 안에서 지형 구간 뒤에 오는 장애물은 바뀐 땅 높이에 놓는다
    let groupLevel = level;
    let last: Item | null = previous;
    for (let index = 0; index < group.length; index++) {
      const item = group[index];
      if (last !== null) {
        // 하늘 동전 바로 뒤도 묶음 사이처럼 쉰다
        const rest = index === 0 || 'sky' in last ? restSeconds : config.combo.gap;
        groupMeet += speedOf(groupMeet) * (itemHalf(last) + itemHalf(item) + rest);
      } else {
        // 코스 첫 칸: 길게 이어지는 칸(하늘 동전 모양)이 출발선 앞에서 시작하도록 절반만큼 민다
        groupMeet += speedOf(groupMeet) * itemHalf(item);
      }
      const speed = speedOf(groupMeet);
      if ('feature' in item) {
        placedFeature = createFeature(item.feature, groupMeet, speed, groupLevel, config, random);
        groupMeet = Math.max(groupMeet, placedFeature.exit);
        groupLevel = placedFeature.level;
      } else if ('sky' in item) {
        // 하늘 동전은 그 자리 땅 높이로 옮긴다 (GROUND_Y 기준으로 놓인다)
        const placement = placeSkyPattern(item.sky, groupMeet, speed);
        for (const coin of placement.coins) coin.y += groupLevel - GROUND_Y;
        placedSky.push(placement);
        placedSkyJumps.push(...placement.jumps);
      } else {
        const obstacle = makeObstacle(item.kind, 0, speed);
        // 스프링은 만나는 곳이 튀어 오른 길의 한가운데가 되도록 그만큼 앞에 놓는다
        const meetAt = item.kind === 'spring' ? groupMeet - (speed * SPRING_FLIGHT_SECONDS) / 2 : groupMeet;
        obstacle.x = courseXForMeeting(meetAt, obstacle.width, obstacle.speed, speed);
        // 지금 땅 높이에 맞춘다 (장애물은 GROUND_Y 기준으로 만들어진다)
        obstacle.y += groupLevel - GROUND_Y;
        obstacle.highCoins = item.high;
        placedObstacles.push(obstacle);
        // 스프링 아래 (2026-12-21): 튀어 오른 길 한가운데에 넓은 장애물을 놓아 스프링을 밟고 넘게 한다
        if (item.kind === 'spring') {
          const payload = makeObstacle(springPayloadKind(config.kinds), 0, speed);
          payload.x = courseXForMeeting(groupMeet, payload.width, payload.speed, speed);
          payload.y += groupLevel - GROUND_Y;
          placedObstacles.push(payload);
        }
      }
      last = item;
    }
    if (groupMeet > lastMeet) break;
    obstacles.push(...placedObstacles);
    skyPlacements.push(...placedSky);
    if (placedSky.length > 0) lastSky = groupMeet;
    skyJumps.push(...placedSkyJumps);
    if (placedFeature !== null) {
      const feature = placedFeature;
      if (sectionDue !== null) sectionsPlaced += 1;
      addPieces(feature);
      level = feature.level;
      waters.push(...feature.waters);
      clouds.push(...feature.clouds);
      obstacles.push(...feature.fish);
      sectionJumps.push(...feature.jumps);
      extraCoins.push(...feature.coins);
      bonusCoins.push(...(feature.bonus ?? []));
      featureSpans.push({ start: feature.start, end: feature.exit });
    }
    meet = groupMeet;
    previous = last;
  }
  fillFlat(length + AFTER_FINISH);
  clouds.sort((a, b) => a.x - b.x);
  const levelAt = (x: number) => groundTopAt(ground, x) ?? GROUND_Y;
  // 간식은 듬성듬성 (약 TREAT_SPACING_SECONDS마다 하나)
  const candidates = placeCoins(obstacles, skyPlacements, featureSpans, extraCoins, speedOf, levelAt, config.speed * 0.5, length);
  const spacing = config.speed * TREAT_SPACING_SECONDS;
  const extra = stageNumber(stage) >= EXTRA_FRUIT_FROM ? EXTRA_FRUIT_COUNT : 0;
  const thinned = addExtraFruit(thinTreats(candidates, spacing), candidates, extra, length, spacing * 0.4);
  // 스프링 꼭대기마다 딸기 (보통 점프로는 안 닿음)
  const springFruits = obstacles
    .filter((obstacle) => obstacle.kind === 'spring')
    .map((spring) => springApexFruit(spring, speedOf(spring.x), levelAt(spring.x)));
  const coins = addSpringFruit(addSpringFruit(thinned, springFruits, config.speed * 0.4), bonusCoins, config.speed * 0.25);
  return { length, ground, obstacles, skyJumps, waters, clouds, sectionJumps, coins };
}
