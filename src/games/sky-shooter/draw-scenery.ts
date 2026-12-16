import { fillBackground, fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { SCROLL_SPEED, SKY_WORLD_SIZE } from './physics';
import type { SkyShooterWorld } from './world';

// 배경 그리기: 아래로 흐르는 별(멀수록 느리고 작다), 빠르게 스치는 속도선. 그림 파일로 바꿀 때 이 파일만 고친다.
// - sky(1~8): 푸른 밤하늘과 옅은 구름
// - midnight(9~12): 거의 검은 깊은 밤, 보랏빛 성운, 천천히 흐르는 달, 반짝이는 별 (후반 느낌)

const COLORS = {
  sky: '#0f1a3d',
  starFar: '#5a6a9a',
  starNear: '#dfe8ff',
  cloud: 'rgba(120, 140, 220, 0.12)',
  speedLine: 'rgba(200, 215, 255, 0.16)',
};

const MIDNIGHT = {
  sky: '#06060f',
  nebula: 'rgba(150, 70, 200, 0.10)',
  nebulaCore: 'rgba(230, 90, 170, 0.07)',
  moon: '#e9e4cf',
  moonShade: '#cfc8ad',
  moonGlow: 'rgba(233, 228, 207, 0.08)',
  starFar: '#6b5f8f',
  starNear: '#fff4e0',
  twinkle: '#ffffff',
};

const { width, height } = SKY_WORLD_SIZE;

// 별 한 층: 순서 번호로 위치를 정하고, 흐른 시간만큼 아래로 내린다 (화면 아래로 나가면 위에서 다시)
function drawStarLayer(
  ctx: DrawContext,
  time: number,
  count: number,
  speedRatio: number,
  radius: number,
  color: string,
  seed: number
): void {
  'worklet';
  const shift = time * SCROLL_SPEED * speedRatio;
  for (let i = 0; i < count; i++) {
    const x = ((i * 97 + seed * 31) % 353) + 3;
    const y = (((i * 151 + seed * 67) % height) + shift) % height;
    fillCircle(ctx, { x, y, radius }, color);
  }
}

// worklet 함수는 부르는 곳보다 위에 정의해야 한다 (UI 스레드에서는 아래쪽 함수가 아직 없음)
// 빠르게 스쳐 지나가는 가는 선 (날고 있다는 느낌)
function drawSpeedLines(ctx: DrawContext, time: number): void {
  'worklet';
  const shift = time * SCROLL_SPEED * 5;
  for (let i = 0; i < 6; i++) {
    const x = ((i * 131 + 47) % 340) + 10;
    const length = 40 + (i % 3) * 25;
    const y = (((i * 263) % (height + length)) + shift) % (height + length) - length;
    fillBox(ctx, { x, y, width: 1.5, height: length }, COLORS.speedLine);
  }
}

// 깊은 밤 (9~12): 성운 → 달 → 별 → 반짝이는 별
function drawMidnight(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  fillBackground(ctx, width, height, MIDNIGHT.sky);
  // 아주 천천히 흐르는 보랏빛 성운
  const nebulaShift = world.time * SCROLL_SPEED * 0.2;
  for (let i = 0; i < 2; i++) {
    const y = ((i * 380 + nebulaShift) % (height + 300)) - 150;
    const x = i === 0 ? 90 : width - 100;
    fillCircle(ctx, { x, y, radius: 110 }, MIDNIGHT.nebula);
    fillCircle(ctx, { x: x + 30, y: y - 20, radius: 60 }, MIDNIGHT.nebulaCore);
  }
  // 달: 오른쪽 위에서 아주 천천히 내려가고, 화면을 지나면 다시 위에서
  const moonY = ((world.time * SCROLL_SPEED * 0.05 + 90) % (height + 160)) - 80;
  fillCircle(ctx, { x: width - 70, y: moonY, radius: 46 }, MIDNIGHT.moonGlow);
  fillCircle(ctx, { x: width - 70, y: moonY, radius: 30 }, MIDNIGHT.moon);
  fillCircle(ctx, { x: width - 80, y: moonY - 8, radius: 6 }, MIDNIGHT.moonShade);
  fillCircle(ctx, { x: width - 60, y: moonY + 10, radius: 4 }, MIDNIGHT.moonShade);
  drawStarLayer(ctx, world.time, 40, 0.35, 1.1, MIDNIGHT.starFar, 3);
  drawStarLayer(ctx, world.time, 16, 1, 1.8, MIDNIGHT.starNear, 4);
  // 반짝이는 큰 별 몇 개 (크기가 숨쉬듯 바뀜)
  for (let i = 0; i < 5; i++) {
    const x = ((i * 71 + 23) % 320) + 20;
    const y = (((i * 127 + 40) % height) + world.time * SCROLL_SPEED * 0.6) % height;
    const radius = 1.2 + Math.max(0, Math.sin(world.time * 3 + i * 1.7)) * 1.6;
    fillCircle(ctx, { x, y, radius }, MIDNIGHT.twinkle);
  }
  drawSpeedLines(ctx, world.time);
}

export function drawSky(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  if (world.config.scenery === 'midnight') {
    drawMidnight(ctx, world);
    return;
  }
  fillBackground(ctx, width, height, COLORS.sky);
  // 아주 천천히 흐르는 옅은 구름
  const cloudShift = world.time * SCROLL_SPEED * 0.35;
  for (let i = 0; i < 3; i++) {
    const y = ((i * 230 + cloudShift) % (height + 200)) - 100;
    const x = i % 2 === 0 ? 70 : width - 80;
    fillCircle(ctx, { x, y, radius: 70 }, COLORS.cloud);
    fillCircle(ctx, { x: x + 50, y: y + 20, radius: 50 }, COLORS.cloud);
  }
  drawStarLayer(ctx, world.time, 28, 0.4, 1.2, COLORS.starFar, 1);
  drawStarLayer(ctx, world.time, 14, 1, 1.8, COLORS.starNear, 2);
  drawSpeedLines(ctx, world.time);
}
