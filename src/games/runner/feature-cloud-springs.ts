import type { Coin } from './coins';
import { between, type Feature } from './feature-shared';
import { shiftFeature, springArcFruit, springPad } from './feature-springs';
import { GROUND_Y, WALK_RATIO } from './physics';
import type { Cloud, Water } from './terrain';
import { flight, landingTime, type FlightKind } from './trajectory';

// 구름·스프링 섞인 하늘길 (2026-12-21 사용자 요청, 비슷한 장르 게임의 바다 위 구간 참고, 우리 식으로):
// 땅이 끊기고 아래는 물. 작은 구름과 작은 스프링 발판이 높이를 바꿔 가며 섞여 있다.
// 구름은 밟고 서서 직접 뛰고, 스프링은 밟으면 높이 튄다. 튀어 오른 길을 따라 체리가 포물선으로 놓인다.
// ▶를 끝까지 누르면 다음 발판(구름은 왼쪽 조금 안, 스프링은 가운데)에 내려서게 놓고, 어긋나면 공중에서 ◀ ▶로 맞춘다

export type CloudSpringOptions = {
  // 발판(구름 + 스프링) 수 범위
  steps: { min: number; max: number };
};

// 작은 구름 폭, 구름에 내려서는 자리(왼쪽 끝에서), 구름 오른쪽 끝에서 이만큼 앞에서 뛴다
// 2026-12-23 살짝 줄임 64~92 → 56~80
const CLOUD_WIDTH = { min: 56, max: 80 };
const CLOUD_LAND_IN = 26;
const CLOUD_TAKEOFF_IN = 12;
// 높이 범위 (윗면, 화면 좌표): 스프링은 물 바로 위~조금 위, 구름은 높이
const PAD_TOP = { min: GROUND_Y - 60, max: GROUND_Y - 6 };
const CLOUD_TOP = { min: GROUND_Y - 165, max: GROUND_Y - 45 };
const TAKEOFF_BEFORE_EDGE = 22;

function clamp(value: number, range: { min: number; max: number }): number {
  return Math.min(range.max, Math.max(range.min, value));
}

function smallCloud(left: number, width: number, top: number): Cloud {
  return {
    x: left, width, baseTop: top, moving: false, phase: 0, crumbleDelay: -1, crumbleTime: -1, drop: 0, dropSpeed: 0,
    stone: false, slide: 0, sink: false, sinkDepth: 0, submerged: false, spring: false, bounceTime: -10,
  };
}

// 이 길로 target 높이에 내려설 수 있게 (꼭대기보다 높으면 낮춘다)
function reachable(kind: FlightKind, fromTop: number, target: number): { target: number; air: number } {
  let top = target;
  for (let i = 0; i < 20; i++) {
    const air = landingTime(flight(kind, fromTop), top);
    if (air > 0) return { target: top, air };
    top += 12;
  }
  return { target: fromTop, air: landingTime(flight(kind, fromTop), fromTop) };
}

export function createCloudSpringSection(
  entry: number,
  speed: number,
  level: number,
  options: CloudSpringOptions,
  random: () => number
): Feature {
  const walk = speed * WALK_RATIO;
  const water: Water = { x: entry + TAKEOFF_BEFORE_EDGE, width: 0 };
  const bonus: Coin[] = [];
  const feature: Feature = {
    start: entry - 10, exit: entry, level, pieces: [], clouds: [], waters: [water], fish: [], coins: [], jumps: [], bonus,
  };
  const count = Math.floor(between(random, options.steps.min, options.steps.max + 1));
  let takeoff = entry;
  let fromTop = GROUND_Y;
  let fromSpring = false;
  let springs = 0;
  for (let i = 0; i <= count; i++) {
    const last = i === count;
    const kind: FlightKind = fromSpring ? 'spring' : 'single';
    // 다음 발판: 스프링이 연달아 셋 나오지 않게, 구간에 스프링이 적어도 둘
    const remaining = count - i;
    const wantSpring: boolean = !last && (springs + remaining <= 2 || (random() < 0.5 && !(fromSpring && springs >= 2)));
    const rise = fromSpring ? between(random, -140, -20) : between(random, -85, 45);
    const desired = last ? GROUND_Y : wantSpring ? clamp(fromTop + Math.abs(rise) * 0.4, PAD_TOP) : clamp(fromTop + rise, CLOUD_TOP);
    const { target, air } = reachable(kind, fromTop, desired);
    const landing = takeoff + walk * air;
    feature.jumps.push({ x: takeoff, double: false });
    if (fromSpring) bonus.push(...springArcFruit(takeoff, flight('spring', fromTop), air, walk));
    if (last) {
      water.width = landing - 40 - water.x;
      feature.exit = landing + walk * 0.2;
      break;
    }
    if (wantSpring) {
      feature.clouds.push(springPad(landing, target));
      springs += 1;
      takeoff = landing;
    } else {
      const width = between(random, CLOUD_WIDTH.min, CLOUD_WIDTH.max);
      const cloudLeft = landing - CLOUD_LAND_IN;
      feature.clouds.push(smallCloud(cloudLeft, width, target));
      takeoff = cloudLeft + width - CLOUD_TAKEOFF_IN;
    }
    fromTop = target;
    fromSpring = wantSpring;
  }
  return shiftFeature(feature, level);
}
