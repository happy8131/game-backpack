import { fillBackground, fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { GROUND_Y, RUNNER_WORLD_SIZE } from './physics';
import { courseToScreenX } from './step';
import type { RunnerWorld } from './world';

// 배경 그리기: 하늘, 구름·언덕(천천히 흐름), 땅, 결승선 (도형으로, 나중에 그림 파일로 바꿀 때 이 파일만 고친다)

const COLORS = {
  sky: '#bfe6ff',
  cloud: '#ffffff',
  hillFar: '#9fd38a',
  hillNear: '#7cc464',
  grass: '#5bb04a',
  dirt: '#a0743f',
  dirtStripe: '#8b5a2b',
  pole: '#5a5f6a',
  flagLight: '#ffffff',
  flagDark: '#1b2333',
};

const { width, height } = RUNNER_WORLD_SIZE;

// 일정 간격으로 되풀이되는 배경 조각의 가로 위치 (멀수록 느리게 흐른다)
function repeatX(distance: number, speedRatio: number, spacing: number, index: number): number {
  'worklet';
  const shift = (distance * speedRatio) % spacing;
  return index * spacing - shift;
}

export function drawSky(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  fillBackground(ctx, width, height, COLORS.sky);
  // 구름 (아주 천천히)
  for (let i = 0; i < 4; i++) {
    const x = repeatX(world.distance, 0.1, 140, i);
    const y = 60 + (i % 2) * 40;
    fillCircle(ctx, { x, y, radius: 16 }, COLORS.cloud);
    fillCircle(ctx, { x: x + 18, y: y - 6, radius: 20 }, COLORS.cloud);
    fillCircle(ctx, { x: x + 38, y, radius: 15 }, COLORS.cloud);
  }
  // 먼 언덕, 가까운 언덕
  for (let i = 0; i < 4; i++) {
    fillCircle(ctx, { x: repeatX(world.distance, 0.25, 160, i), y: GROUND_Y + 30, radius: 90 }, COLORS.hillFar);
  }
  for (let i = 0; i < 5; i++) {
    fillCircle(ctx, { x: repeatX(world.distance, 0.5, 110, i) + 40, y: GROUND_Y + 20, radius: 55 }, COLORS.hillNear);
  }
}

export function drawGround(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  fillBox(ctx, { x: 0, y: GROUND_Y, width, height: height - GROUND_Y }, COLORS.dirt);
  fillBox(ctx, { x: 0, y: GROUND_Y, width, height: 10 }, COLORS.grass);
  // 땅 줄무늬가 달리는 속도로 흘러 속도감을 준다
  for (let i = 0; i < 9; i++) {
    const x = repeatX(world.distance, 1, 48, i);
    fillBox(ctx, { x, y: GROUND_Y + 26, width: 22, height: 6 }, COLORS.dirtStripe);
    fillBox(ctx, { x: x + 24, y: GROUND_Y + 50, width: 14, height: 6 }, COLORS.dirtStripe);
  }
}

// 결승선: 체크무늬 깃발과 기둥
export function drawFinish(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  const x = courseToScreenX(world, world.courseLength);
  if (x < -60 || x > width + 10) return;
  const poleTop = GROUND_Y - 150;
  fillBox(ctx, { x, y: poleTop, width: 6, height: 150 }, COLORS.pole);
  const cell = 10;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const dark = (row + col) % 2 === 0;
      fillBox(
        ctx,
        { x: x + 6 + col * cell, y: poleTop + row * cell, width: cell, height: cell },
        dark ? COLORS.flagDark : COLORS.flagLight
      );
    }
  }
  // 땅 위 결승 줄
  for (let i = 0; i < 2; i++) {
    fillBox(ctx, { x: x + i * 8, y: GROUND_Y, width: 8, height: 10 }, i % 2 === 0 ? COLORS.flagDark : COLORS.flagLight);
  }
}
