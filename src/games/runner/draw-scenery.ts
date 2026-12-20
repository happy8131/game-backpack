import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import { drawNightSky, drawSkyBands, drawSnowfall, drawSnowMountains, drawSunsetSun } from './draw-sky-extras';
import { groundTopAt } from './ground';
import { courseToScreenX } from './obstacles';
import { GROUND_Y, PLAYER_X, RUNNER_WORLD_SIZE } from './physics';
import { SCENERY_PALETTES } from './scenery-themes';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 배경 그리기: 하늘, 구름·언덕(천천히 흐름, 화면 고정), 결승선(세계 좌표). 땅은 draw-ground.ts. 색은 구간마다 다르다(scenery-themes.ts)
// (도형으로, 나중에 그림 파일로 바꿀 때 이 파일들만 고친다)

const COLORS = {
  pole: '#5a5f6a',
  flagLight: '#ffffff',
  flagDark: '#1b2333',
};

const { width } = RUNNER_WORLD_SIZE;

// 일정 간격으로 되풀이되는 배경 조각의 가로 위치 (멀수록 느리게 흐른다)
function repeatX(distance: number, speedRatio: number, spacing: number, index: number): number {
  'worklet';
  const shift = (distance * speedRatio) % spacing;
  return index * spacing - shift;
}

// 숲 배경 그림이 천천히 따라오는 빠르기 (가까운 땅의 0.2배)
const BACKGROUND_PARALLAX = 0.2;

// 숲 배경 그림 (18-5g): 화면 높이에 맞춰 키우고 옆으로 이어 붙여 천천히 흐른다. 그림이 없으면 false
function drawForest(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): boolean {
  'worklet';
  const image =
    world.theme === 'day' ? sprites['bg-forest-day']
      : world.theme === 'sunset' ? sprites['bg-forest-sunset']
        : world.theme === 'night' ? sprites['bg-forest-night']
          : null;
  if (image === null) return false;
  const height = RUNNER_WORLD_SIZE.height;
  const width = (image.width() / image.height()) * height;
  const shift = ((world.scroll + PLAYER_X) * BACKGROUND_PARALLAX) % width;
  // 가로 화면(2026-12-21)은 그림 한 장보다 넓어서, 화면을 덮을 만큼 이어 붙인다
  const copies = Math.ceil(RUNNER_WORLD_SIZE.width / width) + 1;
  for (let i = 0; i < copies; i++) {
    // 이음새에 1칸 겹쳐 그려 틈이 안 보이게
    drawSprite(ctx, image, i * width - shift + width / 2, height / 2, width + 1, height);
  }
  return true;
}

export function drawSky(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  if (drawForest(ctx, world, sprites)) return;
  const palette = SCENERY_PALETTES[world.theme];
  drawSkyBands(ctx, palette.skyTop, palette.skyBottom);
  if (world.theme === 'sunset') drawSunsetSun(ctx);
  if (world.theme === 'night') drawNightSky(ctx, world);
  if (world.theme === 'snow') drawSnowMountains(ctx, world);
  // 구름 (아주 천천히, 밤에는 옅게 1개 걸러 하나)
  for (let i = 0; i < Math.ceil(width / 140) + 1; i++) {
    if (world.theme === 'night' && i % 2 === 1) continue;
    const x = repeatX((world.scroll + PLAYER_X), 0.1, 140, i);
    const y = 60 + (i % 2) * 40;
    fillCircle(ctx, { x, y, radius: 16 }, palette.cloud);
    fillCircle(ctx, { x: x + 18, y: y - 6, radius: 20 }, palette.cloud);
    fillCircle(ctx, { x: x + 38, y, radius: 15 }, palette.cloud);
  }
  // 먼 언덕, 가까운 언덕
  for (let i = 0; i < Math.ceil(width / 160) + 2; i++) {
    fillCircle(ctx, { x: repeatX((world.scroll + PLAYER_X), 0.25, 160, i), y: GROUND_Y + 30, radius: 90 }, palette.hillFar);
  }
  for (let i = 0; i < Math.ceil(width / 110) + 2; i++) {
    fillCircle(ctx, { x: repeatX((world.scroll + PLAYER_X), 0.5, 110, i) + 40, y: GROUND_Y + 20, radius: 55 }, palette.hillNear);
  }
}

// 결승선: 체크무늬 깃발과 기둥
export function drawFinish(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  // 보스 스테이지는 결승선 대신 보스 방
  if (world.boss !== null) return;
  const x = courseToScreenX(world, world.courseLength);
  if (x < -60 || x > width + 10) return;
  const ground = groundTopAt(world.ground, world.courseLength) ?? GROUND_Y;
  const poleTop = ground - 150;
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
    fillBox(ctx, { x: x + i * 8, y: ground, width: 8, height: 10 }, i % 2 === 0 ? COLORS.flagDark : COLORS.flagLight);
  }
}

// 앞쪽 날씨 (눈 덮인 산의 내리는 눈). 사람·장애물 위에 그린다
export function drawWeather(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  if (world.theme === 'snow') drawSnowfall(ctx, world);
}
