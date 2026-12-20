import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import { courseToScreenX } from './obstacles';
import { CLOUD_SHAKE, CLOUD_THICKNESS, HIPPO_ABOVE_WATER, RUNNER_WORLD_SIZE } from './physics';
import { SCENERY_PALETTES, type SceneryPalette } from './scenery-themes';
import { drawSlicedSprite, themeTint } from './draw-textures';
import type { RunnerSprites } from './sprites';
import { cloudLeft, cloudTop, type Cloud } from './terrain';
import type { RunnerWorld } from './world';

// 밟는 구름 그리기: 납작한 몽실 구름. 무너지는 구름은 금이 가 있고 밟으면 흔들리다 떨어지며,
// 움직이는 구름은 아래에 작은 하늘색 날개가 있다. 기둥 구간의 떠 있는 흙섬 발판도 여기서 그린다

const COLORS = {
  cloud: '#ffffff',
  shade: '#dbe7f3',
  crumble: '#e9e2d6',
  crumbleShade: '#c9bca7',
  crack: '#9c8b70',
  wing: '#8fd0ff',
};
// 흙섬 아래로 좁아지는 깊이
const ISLAND_DEPTH = 22;
// 그림으로 그릴 때 구름·흙섬 높이
const CLOUD_DRAW_HEIGHT = 32;
const ISLAND_DRAW_HEIGHT = 46;

// 움직이는 구름 아래 작은 날개 (위아래·좌우 모두)
function drawCloudWings(ctx: DrawContext, cloud: Cloud, x: number, top: number, time: number): void {
  'worklet';
  if (!cloud.moving && cloud.slide <= 0) return;
  const flap = Math.sin(time * 14) * 3;
  fillCircle(ctx, { x: x + 10, y: top + CLOUD_THICKNESS + flap, radius: 5 }, COLORS.wing);
  fillCircle(ctx, { x: x + cloud.width - 10, y: top + CLOUD_THICKNESS - flap, radius: 5 }, COLORS.wing);
}

// 하마 그림(160×56)에서 등 윗면과 물 높이가 있는 줄 (비율). 물 아래 줄은 잘라 쓴다
const HIPPO_BACK_ROW = 12 / 56;
const HIPPO_WATER_ROW = 41 / 56;

// 하마 그림: 등이 밟는 높이(top)에 오게 놓고, 물 표면 아래는 잘라서 그린다 (가라앉으면 덜 보임)
function drawHippoImage(ctx: DrawContext, sprites: RunnerSprites, x: number, top: number, width: number, surface: number): boolean {
  'worklet';
  const image = sprites.hippo;
  if (image === null) return false;
  const imageHeight = image.height();
  // 그림 1칸 = 세계 k: 등~물 높이가 처음 물 위로 나온 높이(HIPPO_ABOVE_WATER + 8)가 되게
  const k = (HIPPO_ABOVE_WATER + 8) / ((HIPPO_WATER_ROW - HIPPO_BACK_ROW) * imageHeight);
  const imageTop = top - HIPPO_BACK_ROW * imageHeight * k;
  const rows = Math.min(HIPPO_WATER_ROW * imageHeight, (surface - imageTop) / k);
  if (rows <= 0) return true;
  drawSprite(ctx, image, x + width / 2, imageTop + (rows * k) / 2, width * 1.2, rows * k, {
    source: { x: 0, y: 0, width: image.width(), height: rows },
  });
  return true;
}

// 타면 가라앉는 하마 (18-5d): 물 위로 나온 등과 오른쪽 머리. 물 위 부분만 그리고 물결을 두른다
function drawHippo(ctx: DrawContext, sprites: RunnerSprites, x: number, top: number, width: number, surface: number, time: number): void {
  'worklet';
  const visible = surface - top;
  if (visible <= 0) return;
  if (drawHippoImage(ctx, sprites, x, top, width, surface)) {
    const ripple = Math.sin(time * 6) * 2;
    fillBox(ctx, { x: x - 6 + ripple, y: surface - 2, width: width + 12, height: 4 }, 'rgba(255,255,255,0.75)', 2);
    return;
  }
  const body = '#8d7fb0';
  const belly = '#b3a6d4';
  fillBox(ctx, { x, y: top, width, height: visible + 4 }, body, Math.min(14, visible));
  fillBox(ctx, { x: x + 8, y: top + 3, width: width * 0.4, height: 4 }, belly, 2);
  // 머리 (오른쪽 끝): 귀, 눈, 콧구멍
  const hx = x + width - 14;
  fillCircle(ctx, { x: hx - 6, y: top - 2, radius: 4 }, body);
  fillCircle(ctx, { x: hx + 6, y: top - 2, radius: 4 }, body);
  fillCircle(ctx, { x: hx - 4, y: top + 5, radius: 3 }, '#ffffff');
  fillCircle(ctx, { x: hx - 3.5, y: top + 5, radius: 1.6 }, '#1d1d1f');
  fillCircle(ctx, { x: hx + 7, y: top + 7, radius: 1.5 }, '#4b3f6b');
  // 물결
  const wave = Math.sin(time * 6) * 2;
  fillBox(ctx, { x: x - 6 + wave, y: surface - 2, width: width + 12, height: 4 }, 'rgba(255,255,255,0.75)', 2);
}

// 기둥 구간의 떠 있는 발판: 땅과 같은 흙·풀 색의 작은 흙섬 (윗면 풀, 아래로 좁아지는 흙)
function drawIslandLedge(ctx: DrawContext, x: number, top: number, width: number, palette: SceneryPalette): void {
  'worklet';
  const body = top + CLOUD_THICKNESS - 6;
  fillBox(ctx, { x, y: top + 4, width, height: CLOUD_THICKNESS - 10 }, palette.dirt);
  fillPolygon(ctx, [[x, body], [x + width, body], [x + width * 0.7, body + ISLAND_DEPTH], [x + width * 0.3, body + ISLAND_DEPTH]], palette.dirt);
  fillBox(ctx, { x: x + width * 0.4, y: body + 4, width: Math.max(8, width * 0.2), height: 5 }, palette.dirtStripe);
  fillBox(ctx, { x: x - 3, y: top, width: width + 6, height: 11 }, palette.grass, 5);
}

// 스프링 물길의 발판 (2026-12-21): 스프링 그림을 발판 폭으로 (양 끝은 그대로, 가운데만 늘림). 튄 직후 잠깐 눌린다
const SPRING_PAD_HEIGHT = 26;
const SPRING_SQUASH_SECONDS = 0.18;

function drawSpringPad(ctx: DrawContext, sprites: RunnerSprites, x: number, top: number, width: number, sinceBounce: number): void {
  'worklet';
  const squash = sinceBounce >= 0 && sinceBounce < SPRING_SQUASH_SECONDS ? 1 - 0.35 * (1 - sinceBounce / SPRING_SQUASH_SECONDS) : 1;
  const height = SPRING_PAD_HEIGHT * squash;
  const image = sprites['obstacle-spring'];
  if (image !== null) {
    drawSlicedSprite(ctx, image, x - 2, top + (SPRING_PAD_HEIGHT - height) - 3, width + 4, height, null);
    return;
  }
  fillBox(ctx, { x, y: top + (SPRING_PAD_HEIGHT - height), width, height: 7 }, '#e5484d', 3);
  fillBox(ctx, { x: x + width / 2 - 6, y: top + 7, width: 12, height: height - 7 }, '#9aa4b2', 2);
}

export function drawClouds(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  for (const cloud of world.clouds) {
    let x = courseToScreenX(world, cloudLeft(cloud, world.time));
    if (x > RUNNER_WORLD_SIZE.width + 20 || x + cloud.width < -20) continue;
    const top = cloudTop(cloud, world.time);
    if (top > world.camera + RUNNER_WORLD_SIZE.height) continue;
    if (cloud.sink) {
      // 물 표면 = 처음 등 높이 + 물 위로 나온 높이 + 물 그림의 표면 여백(8)
      drawHippo(ctx, sprites, x, top, cloud.width, cloud.baseTop + HIPPO_ABOVE_WATER + 8, world.time);
      continue;
    }
    if (cloud.spring) {
      drawSpringPad(ctx, sprites, x, top, cloud.width, world.time - cloud.bounceTime);
      continue;
    }
    if (cloud.stone) {
      const island = sprites['platform-island'];
      // 흙섬 그림: 풀 윗면이 밟는 높이에 오게, 양 끝은 그대로 두고 가운데만 늘림
      if (island !== null) drawSlicedSprite(ctx, island, x - 4, top - 5, cloud.width + 8, ISLAND_DRAW_HEIGHT, themeTint(world.theme));
      else drawIslandLedge(ctx, x, top, cloud.width, SCENERY_PALETTES[world.theme]);
      continue;
    }
    const crumbly = cloud.crumbleDelay >= 0;
    // 밟은 뒤 무너지기 전까지 흔들린다
    if (crumbly && cloud.crumbleTime >= 0 && cloud.dropSpeed === 0) {
      x += Math.sin(world.time * 60) * CLOUD_SHAKE;
    }
    const cloudImage = crumbly ? sprites['platform-cloud-crumble'] : sprites['platform-cloud'];
    if (cloudImage !== null) {
      // 구름 그림: 평평한 윗면이 밟는 높이에 오게
      drawSlicedSprite(ctx, cloudImage, x - 3, top - 4, cloud.width + 6, CLOUD_DRAW_HEIGHT, world.theme === 'night' ? 'rgba(40,50,110,0.35)' : null);
      drawCloudWings(ctx, cloud, x, top, world.time);
      continue;
    }
    const face = crumbly ? COLORS.crumble : COLORS.cloud;
    const shade = crumbly ? COLORS.crumbleShade : COLORS.shade;
    const width = cloud.width;
    // 아래 그림자, 몸통, 윗면 몽실 둥근 혹
    fillBox(ctx, { x, y: top + 6, width, height: CLOUD_THICKNESS - 4 }, shade, 10);
    fillBox(ctx, { x, y: top, width, height: CLOUD_THICKNESS - 6 }, face, 10);
    const bumps = Math.max(2, Math.floor(width / 28));
    for (let i = 0; i < bumps; i++) {
      const bx = x + ((i + 0.5) * width) / bumps;
      fillCircle(ctx, { x: bx, y: top + 3, radius: 9 + (i % 2) * 3 }, face);
    }
    if (crumbly) {
      for (let i = 1; i < 3; i++) {
        const cx = x + (width * i) / 3;
        fillBox(ctx, { x: cx, y: top + 2, width: 2, height: CLOUD_THICKNESS - 8 }, COLORS.crack);
        fillBox(ctx, { x: cx - 4, y: top + 8, width: 6, height: 2 }, COLORS.crack);
      }
    }
    drawCloudWings(ctx, cloud, x, top, world.time);
  }
}
