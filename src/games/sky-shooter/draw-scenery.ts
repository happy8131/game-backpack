import { fillBackground, fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { SCROLL_SPEED, SKY_WORLD_SIZE } from './physics';
import type { SkyShooterWorld } from './world';

// 배경 그리기: 밤하늘, 아래로 흐르는 별(멀수록 느리고 작다), 빠르게 스치는 속도선. 그림 파일로 바꿀 때 이 파일만 고친다.

const COLORS = {
  sky: '#0f1a3d',
  starFar: '#5a6a9a',
  starNear: '#dfe8ff',
  cloud: 'rgba(120, 140, 220, 0.12)',
  speedLine: 'rgba(200, 215, 255, 0.16)',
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

export function drawSky(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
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
