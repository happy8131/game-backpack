import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { GROUND_Y, PLAYER_X, RUNNER_WORLD_SIZE } from './physics';
import type { RunnerWorld } from './world';

// 구간별 하늘 꾸밈: 노을의 지는 해, 밤의 별과 달, 눈 덮인 산의 먼 설산과 내리는 눈

const { width, height } = RUNNER_WORLD_SIZE;

// 같은 자리에 늘 같은 별·눈송이가 나오도록 번호로 정하는 0~1 값
function hash01(n: number): number {
  'worklet';
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// 노을: 지평선에 걸친 큰 해
export function drawSunsetSun(ctx: DrawContext): void {
  'worklet';
  fillCircle(ctx, { x: 250, y: GROUND_Y - 60, radius: 70 }, 'rgba(255, 214, 120, 0.35)');
  fillCircle(ctx, { x: 250, y: GROUND_Y - 60, radius: 48 }, '#ffd36e');
}

// 밤: 반짝이는 별과 초승달
export function drawNightSky(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  for (let i = 0; i < 40; i++) {
    const x = (hash01(i) * width - (world.scroll + PLAYER_X) * 0.02 + width * 10) % width;
    const y = hash01(i + 100) * (GROUND_Y - 140);
    const twinkle = 0.5 + 0.5 * Math.sin(world.time * 3 + i);
    const radius = 0.8 + hash01(i + 200) * 1.2;
    fillCircle(ctx, { x, y, radius: radius * (0.7 + twinkle * 0.5) }, '#ffffff');
  }
  fillCircle(ctx, { x: 290, y: 70, radius: 24 }, '#fff4c2');
  fillCircle(ctx, { x: 300, y: 62, radius: 22 }, '#0f1838');
}

// 눈 덮인 산: 먼 설산 줄기 (언덕보다 뒤에 그린다)
export function drawSnowMountains(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  const spacing = 150;
  const shift = ((world.scroll + PLAYER_X) * 0.12) % spacing;
  for (let i = -1; i < Math.ceil(width / spacing) + 1; i++) {
    const x = i * spacing - shift;
    const peakY = GROUND_Y - 170 - (i % 2 === 0 ? 30 : 0);
    fillPolygon(ctx, [[x - 20, GROUND_Y], [x + 75, peakY], [x + 170, GROUND_Y]], '#8fa6bf');
    // 봉우리의 눈
    fillPolygon(ctx, [[x + 52, peakY + 30], [x + 75, peakY], [x + 98, peakY + 30], [x + 75, peakY + 22]], '#ffffff');
  }
}

// 눈 덮인 산: 천천히 내리는 눈 (맨 앞에 그린다)
export function drawSnowfall(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  for (let i = 0; i < 30; i++) {
    const fall = 30 + hash01(i + 300) * 40;
    const y = (hash01(i + 400) * height + world.time * fall) % height;
    const sway = Math.sin(world.time * 1.5 + i) * 8;
    const x = (hash01(i + 500) * width + sway - (world.scroll + PLAYER_X) * 0.3 + width * 50) % width;
    fillCircle(ctx, { x, y, radius: 1.5 + hash01(i + 600) * 1.5 }, 'rgba(255, 255, 255, 0.85)');
  }
}

// 두 #rrggbb 색의 가운데 색
function mixColor(a: string, b: string): string {
  'worklet';
  const channel = (color: string, i: number) => parseInt(color.slice(1 + i * 2, 3 + i * 2), 16);
  let out = '#';
  for (let i = 0; i < 3; i++) {
    const value = Math.round((channel(a, i) + channel(b, i)) / 2);
    out += (value < 16 ? '0' : '') + value.toString(16);
  }
  return out;
}

// 하늘 띠 (위·아래 두 색 사이를 몇 줄로 나눠 칠해 그라데이션처럼 보이게)
export function drawSkyBands(ctx: DrawContext, top: string, bottom: string): void {
  'worklet';
  fillBox(ctx, { x: 0, y: 0, width, height: GROUND_Y }, bottom);
  fillBox(ctx, { x: 0, y: 0, width, height: GROUND_Y * 0.45 }, top);
  fillBox(ctx, { x: 0, y: GROUND_Y * 0.45, width, height: GROUND_Y * 0.15 }, mixColor(top, bottom));
}
