import type { Feature } from './feature-shared';
import { createPillars } from './feature-pillars';
import { createSlope } from './feature-slope';
import { createSteps } from './feature-steps';
import { GROUND_Y, LEVEL_RANGE } from './physics';
import { createSkySection } from './sky-section';
import { createCloudSpringSection } from './feature-cloud-springs';
import { createSpringSection } from './feature-springs';
import type { RunnerConfig } from './stages';

// 지형 구간 고르기와 만들기 연결 (코스를 짤 때): 구름 구간(sky-section.ts), 돌기둥 구간(feature-pillars.ts),
// 계단(feature-steps.ts), 오르막·내리막(feature-slope.ts)

export type FeatureKind = 'clouds' | 'springs' | 'cloudSprings' | 'pillars' | 'stepUp' | 'stepDown' | 'slopeUp' | 'slopeDown';

// 오르내릴 방향: 높이 올라와 있으면 내려가기 쉽게, 낮으면 올라가기 쉽게. 범위 끝 가까이면 반대쪽으로만
export function chooseUp(level: number, random: () => number): boolean {
  if (level - LEVEL_RANGE.min < 80) return false;
  if (LEVEL_RANGE.max - level < 80) return true;
  const upChance = Math.min(0.85, Math.max(0.15, 0.55 + (level - GROUND_Y) / 400));
  return random() < upChance;
}

// 구간 수를 섞은 순서 (구름·돌기둥이 번갈아). 스프링 물길은 가운데쯤, 구름·스프링 하늘길은 뒤쪽에 끼운다
export function sectionOrder(clouds: number, pillars: number, springs = 0, cloudSprings = 0): FeatureKind[] {
  const order: FeatureKind[] = [];
  let c = clouds;
  let p = pillars;
  while (c + p > 0) {
    if (c >= p && c > 0) {
      order.push('clouds');
      c -= 1;
    } else {
      order.push('pillars');
      p -= 1;
    }
  }
  for (let i = 0; i < springs; i++) order.splice(Math.floor(((i + 1) * (order.length + 1)) / (springs + 1)), 0, 'springs');
  for (let i = 0; i < cloudSprings; i++) order.push('cloudSprings');
  return order;
}

export function createFeature(
  kind: FeatureKind,
  entry: number,
  speed: number,
  level: number,
  config: RunnerConfig,
  random: () => number
): Feature {
  switch (kind) {
    case 'clouds':
      return createSkySection(entry, speed, level, config.sections, random);
    case 'springs':
      return createSpringSection(entry, speed, level, config.sections.springs, random);
    case 'cloudSprings':
      return createCloudSpringSection(entry, speed, level, config.sections.cloudSprings, random);
    case 'pillars':
      return createPillars(entry, speed, level, config.terrain, random);
    case 'stepUp':
    case 'stepDown':
      return createSteps(entry, speed, level, kind === 'stepUp', config.terrain, random);
    default:
      return createSlope(entry, speed, level, kind === 'slopeUp', random);
  }
}
