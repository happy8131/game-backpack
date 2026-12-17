import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { isIcyAt, isRoughAt, medianHalfAt, roadCenterAt, roadWidthAt } from './course';
import { CURB_WIDTH, RACER_WORLD_SIZE } from './physics';
import { RACER_PALETTES } from './themes';
import { carScreenY, type RaceWorld } from './world';

// 도로 그리기 (worklet): 화면을 가로 띠로 나눠 띠마다 그 거리의 도로 가운데·폭으로 칠한다.
// 화면 높이 y의 거리 = 내 차 거리 + (차 화면 높이 - y)
const STRIP = 8;
// 풀밭 줄무늬, 연석 무늬, 가운데 점선 간격 (거리)
const GRASS_STRIPE = 80;
const CURB_STRIPE = 30;
const DASH = 50;
// 길가 장식 간격 (거리), 왼쪽 띠 폭
const PALM_GAP = 260;
const SEA_WIDTH = 34;

function distanceAt(world: RaceWorld, y: number): number {
  'worklet';
  return world.car.d + (carScreenY(world) - y);
}

export function screenYOf(world: RaceWorld, d: number): number {
  'worklet';
  return carScreenY(world) - (d - world.car.d);
}

function isEven(value: number, size: number): boolean {
  'worklet';
  return Math.floor(value / size) % 2 === 0;
}

export function drawRoad(ctx: DrawContext, world: RaceWorld): void {
  'worklet';
  const palette = RACER_PALETTES[world.theme];
  const width = RACER_WORLD_SIZE.width;
  for (let y = 0; y < world.viewHeight; y += STRIP) {
    const d = distanceAt(world, y + STRIP / 2);
    const center = roadCenterAt(world.road, d);
    const half = roadWidthAt(world.road, d) / 2;
    // 풀밭(구간마다 모래·눈·밤거리)과 왼쪽 띠(바다·모래 언덕·언 호수·운하)
    fillBox(ctx, { x: 0, y, width, height: STRIP }, isEven(d, GRASS_STRIPE) ? palette.grass : palette.grassStripe);
    // 띠는 도로 왼쪽 가장자리를 넘지 않는다. 바다·운하만 출렁인다
    const wave = world.theme === 'coast' || world.theme === 'neon' ? world.time * 2 : 0;
    const sea = Math.min(SEA_WIDTH + Math.sin(d * 0.02 + wave) * 4, center - half - 4);
    if (sea > 4) {
      fillBox(ctx, { x: 0, y, width: sea, height: STRIP }, palette.sea);
      fillBox(ctx, { x: sea - 3, y, width: 3, height: STRIP }, palette.seaLight);
    }
    // 도로와 가장자리, 연석
    fillBox(ctx, { x: center - half, y, width: half * 2, height: STRIP }, palette.road);
    fillBox(ctx, { x: center - half + CURB_WIDTH, y, width: 3, height: STRIP }, palette.roadEdge);
    fillBox(ctx, { x: center + half - CURB_WIDTH - 3, y, width: 3, height: STRIP }, palette.roadEdge);
    const curb = isEven(d, CURB_STRIPE) ? palette.curbA : palette.curbB;
    fillBox(ctx, { x: center - half, y, width: CURB_WIDTH, height: STRIP }, curb);
    fillBox(ctx, { x: center + half - CURB_WIDTH, y, width: CURB_WIDTH, height: STRIP }, curb);
    // 빙판: 연석 안쪽을 얼음색으로 덮고 반짝이는 줄
    if (isIcyAt(world.road, d)) {
      const inner = half - CURB_WIDTH;
      fillBox(ctx, { x: center - inner, y, width: inner * 2, height: STRIP }, palette.ice);
      const shine = (Math.floor(d / 40) * 53) % 60;
      if (isEven(d, 20)) fillBox(ctx, { x: center - inner + 8 + shine, y, width: 18, height: 3 }, palette.iceShine);
    }
    const median = medianHalfAt(world.road, d);
    if (median > 1) {
      // 갈림길: 느린 편한 길은 돌길 무늬, 가운데 섬은 풀밭과 연석
      const branchWidth = half - median;
      for (const side of [-1, 1]) {
        const branchX = side < 0 ? center - half + CURB_WIDTH + 3 : center + median;
        if (isRoughAt(world.road, d, center + side * (median + branchWidth / 2)) && isEven(d, 16)) {
          for (let stone = 0; stone < branchWidth - CURB_WIDTH - 6; stone += 16) {
            fillBox(ctx, { x: branchX + stone + (isEven(d, 32) ? 0 : 8), y: y + 1, width: 10, height: STRIP - 2 }, palette.rough, 3);
          }
        }
      }
      fillBox(ctx, { x: center - median, y, width: median * 2, height: STRIP }, palette.grass);
      fillBox(ctx, { x: center - median, y, width: Math.min(CURB_WIDTH, median), height: STRIP }, curb);
      fillBox(ctx, { x: center + median - Math.min(CURB_WIDTH, median), y, width: Math.min(CURB_WIDTH, median), height: STRIP }, curb);
    } else if (isEven(d, DASH)) {
      // 가운데 점선
      fillBox(ctx, { x: center - 2, y, width: 4, height: STRIP }, palette.line);
    }
  }
}

// 출발선과 결승선: 도로를 가로지르는 바둑판 줄
function drawCheckerLine(ctx: DrawContext, world: RaceWorld, d: number): void {
  'worklet';
  const y = screenYOf(world, d);
  if (y < -20 || y > world.viewHeight + 20) return;
  const center = roadCenterAt(world.road, d);
  const half = roadWidthAt(world.road, d) / 2;
  const cell = 10;
  const count = Math.floor((half * 2) / cell);
  const left = center - (count * cell) / 2;
  for (let row = 0; row < 2; row += 1) {
    for (let column = 0; column < count; column += 1) {
      const color = (row + column) % 2 === 0 ? '#ffffff' : '#222222';
      fillBox(ctx, { x: left + column * cell, y: y - cell + row * cell, width: cell, height: cell }, color);
    }
  }
}

export function drawLines(ctx: DrawContext, world: RaceWorld): void {
  'worklet';
  drawCheckerLine(ctx, world, 0);
  drawCheckerLine(ctx, world, world.road.length);
}

// 길가 장식 (worklet): 구간마다 야자수·선인장·눈 덮인 전나무·불 켜진 건물
function drawPalm(ctx: DrawContext, x: number, y: number, trunk: string, leaves: string): void {
  'worklet';
  fillBox(ctx, { x: x - 3, y: y - 26, width: 6, height: 28 }, trunk, 2);
  fillCircle(ctx, { x: x - 8, y: y - 28, radius: 9 }, leaves);
  fillCircle(ctx, { x: x + 8, y: y - 28, radius: 9 }, leaves);
  fillCircle(ctx, { x, y: y - 34, radius: 9 }, leaves);
}

function drawCactus(ctx: DrawContext, x: number, y: number, dark: string, light: string): void {
  'worklet';
  fillBox(ctx, { x: x - 5, y: y - 32, width: 10, height: 34 }, dark, 5);
  fillBox(ctx, { x: x - 15, y: y - 22, width: 6, height: 14 }, dark, 3);
  fillBox(ctx, { x: x - 15, y: y - 12, width: 12, height: 5 }, dark, 2);
  fillBox(ctx, { x: x + 9, y: y - 28, width: 6, height: 14 }, dark, 3);
  fillBox(ctx, { x: x + 3, y: y - 18, width: 12, height: 5 }, dark, 2);
  fillBox(ctx, { x: x - 2, y: y - 29, width: 3, height: 26 }, light, 1.5);
}

function drawPine(ctx: DrawContext, x: number, y: number, trunk: string, leaves: string): void {
  'worklet';
  fillBox(ctx, { x: x - 3, y: y - 8, width: 6, height: 10 }, trunk, 1);
  for (let layer = 0; layer < 3; layer += 1) {
    const base = y - 6 - layer * 11;
    const half = 15 - layer * 4;
    fillPolygon(
      ctx,
      [
        [x - half, base],
        [x + half, base],
        [x, base - 16],
      ],
      leaves
    );
    // 눈: 층 끝마다 흰 띠
    fillBox(ctx, { x: x - half + 2, y: base - 3, width: (half - 2) * 2, height: 3 }, '#ffffff', 1.5);
  }
  fillPolygon(
    ctx,
    [
      [x - 4, y - 34],
      [x + 4, y - 34],
      [x, y - 44],
    ],
    '#ffffff'
  );
}

function drawBuilding(ctx: DrawContext, x: number, y: number, body: string, light: string, seed: number): void {
  'worklet';
  const floors = 3 + (seed % 3);
  const width = 30;
  const height = floors * 12 + 6;
  fillBox(ctx, { x: x - width / 2, y: y - height, width, height: height + 2 }, body, 2);
  fillBox(ctx, { x: x - width / 2, y: y - height, width, height: 3 }, seed % 2 === 0 ? '#f72585' : '#4cc9f0');
  for (let floor = 0; floor < floors; floor += 1) {
    for (let column = 0; column < 3; column += 1) {
      // 창문마다 켜짐·꺼짐 (거리로 정해지는 값이라 매 프레임 같음)
      if ((seed + floor * 3 + column) % 4 === 0) continue;
      fillBox(ctx, { x: x - 11 + column * 8, y: y - height + 7 + floor * 12, width: 5, height: 6 }, light, 1);
    }
  }
}

// 길가 장식: 정해진 간격마다 도로 오른쪽에 (왼쪽 띠 쪽은 비워 둠)
export function drawScenery(ctx: DrawContext, world: RaceWorld): void {
  'worklet';
  const palette = RACER_PALETTES[world.theme];
  const carY = carScreenY(world);
  const first = Math.floor((world.car.d - (world.viewHeight - carY) - 40) / PALM_GAP);
  const last = Math.ceil((world.car.d + carY + 40) / PALM_GAP);
  for (let index = first; index <= last; index += 1) {
    const d = index * PALM_GAP;
    const y = screenYOf(world, d);
    const center = roadCenterAt(world.road, d);
    const half = roadWidthAt(world.road, d) / 2;
    const roadRight = center + half;
    const space = RACER_WORLD_SIZE.width - roadRight;
    if (space < 30) continue;
    // 자리마다 조금씩 다르게 (거리로 정해지는 값이라 매 프레임 같음)
    const jitter = ((index * 37) % 11) / 11;
    const x = roadRight + 16 + jitter * (space - 32);
    if (world.theme === 'desert') drawCactus(ctx, x, y, palette.trunk, palette.leaves);
    else if (world.theme === 'snow') drawPine(ctx, x, y, palette.trunk, palette.leaves);
    else if (world.theme === 'neon') drawBuilding(ctx, x, y, palette.trunk, palette.leaves, Math.abs(index * 7));
    else drawPalm(ctx, x, y, palette.trunk, palette.leaves);
  }
}
