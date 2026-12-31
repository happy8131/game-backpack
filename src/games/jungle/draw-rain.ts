import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, type DrawContext } from '../action/drawing';
import { DOT, drawCell, drawFrame, tileArea } from './dots';
import { JUNGLE_WORLD_SIZE } from './physics';
import type { JungleSprites } from './sprites';
import { groundTopAt } from './terrain';
import type { JungleWorld } from './world';

// 밤비 (worklet, 2027-01-01): 빗줄기는 반복 재생되는 애니메이션 레이어 두 겹이다.
// 뒤 레이어(숲 앞, 땅 뒤)와 앞 레이어(주인공 앞)가 서로 다른 빠르기로 내린다. 땅에 튀는 물방울·물안개는 그 위에 따로 얹는다

// 레이어 그림: 256x256 칸 24개 (6x4). 옆과 위아래로 이어지고 마지막 칸 다음이 첫 칸이다
const TILE = 256;
const FRAMES = 24;
const SHEET_COLS = 6;
const BACK_FPS = 15;
const FRONT_FPS = 23;
const SPLASH_FRAMES = 6;
const SPLASHES = 34;
const SPLASH_SECONDS = 0.34;
const SPAN = JUNGLE_WORLD_SIZE.width + 120;
const DRIP_CYCLE = 1.5;

// 0~1 사이의 정해진 무작위 (같은 번호는 늘 같은 값)
function pick(a: number, b: number): number {
  'worklet';
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function wrap(value: number, from: number, span: number): number {
  'worklet';
  return from + ((((value - from) % span) + span) % span);
}

// 비가 맞는 가장 높은 윗면 (없으면 null = 구덩이)
function rainTop(world: JungleWorld, x: number): number | null {
  'worklet';
  let top = groundTopAt(world.level.ground, x);
  for (let i = 0; i < world.level.platforms.length; i++) {
    const plat = world.level.platforms[i];
    if (plat.look === 'hidden' || x < plat.x || x > plat.x + plat.width) continue;
    if (top === null || plat.y < top) top = plat.y;
  }
  return top;
}

// 애니메이션 레이어 한 겹을 화면 가득 깐다 (originX·Y = 화면이 움직인 만큼)
function drawRainLayer(
  ctx: DrawContext,
  image: SkImage | null,
  time: number,
  fps: number,
  originX: number,
  originY: number,
  alpha: number
): void {
  'worklet';
  const frame = Math.floor(time * fps) % FRAMES;
  const sx = (frame % SHEET_COLS) * TILE;
  const sy = Math.floor(frame / SHEET_COLS) * TILE;
  const size = TILE / DOT;
  for (let x = wrap(originX, -60 - size, size); x < JUNGLE_WORLD_SIZE.width + 60; x += size) {
    for (let y = wrap(originY, -190 - size, size); y < 440; y += size) {
      drawCell(ctx, image, sx, sy, TILE, TILE, x, y, { alpha });
    }
  }
}

// 뒤 레이어: 숲 배경 앞, 땅 뒤 (화면 기준)
export function drawRainBack(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, night: number): void {
  'worklet';
  ctx.paint.setAntiAlias(false);
  drawRainLayer(ctx, sprites['rain-back'], world.time, BACK_FPS, -world.cameraX * 0.5, -world.cameraY * 0.5, night);
  ctx.paint.setAntiAlias(true);
}

// 땅·야자수·나무판 윗면에 빗방울이 튄다
function drawSplashes(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, night: number): void {
  'worklet';
  for (let i = 0; i < SPLASHES; i++) {
    const clock = world.time / SPLASH_SECONDS + pick(i, 1);
    const turn = Math.floor(clock);
    const x = wrap(pick(i, turn + 2) * SPAN, world.cameraX - 50, SPAN);
    const top = rainTop(world, x);
    if (top !== null) drawFrame(ctx, sprites['rain-splash'], Math.floor((clock - turn) * SPLASH_FRAMES), SPLASH_FRAMES, x, top - 3, { alpha: night });
  }
}

// 젖은 길: 윗면에 달빛이 비쳐 어른거린다
function drawWetGround(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, night: number): void {
  'worklet';
  const first = Math.floor((world.cameraX - 30) / 15);
  for (let k = first; k < first + 28; k++) {
    const x = k * 15 + pick(k, 5) * 12;
    const top = rainTop(world, x);
    if (top === null) continue;
    const shine = 0.5 + 0.5 * Math.sin(world.time * (2 + pick(k, 6) * 2.5) + k * 1.7);
    drawCell(ctx, sprites['rain-shine'], 0, Math.floor(pick(k, 7) * 3) * 3, 16, 3, x - 5, top + 0.5 + pick(k, 8) * 3.5, { alpha: (0.2 + 0.6 * shine) * night });
  }
}

// 나뭇잎·나무판 끝에 맺혔다 뚝 떨어지는 굵은 물방울
function drawDrips(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, night: number): void {
  'worklet';
  for (let i = 0; i < world.level.platforms.length; i++) {
    const plat = world.level.platforms[i];
    if (plat.look === 'hidden' || plat.x > world.cameraX + 380 || plat.x + plat.width < world.cameraX - 40) continue;
    for (let k = 0; k < 4; k++) {
      const x = plat.x + plat.width * (0.06 + 0.29 * k);
      const t = (world.time + pick(i, k + 20) * DRIP_CYCLE) % DRIP_CYCLE;
      const fall = Math.max(0, t - 0.7);
      const y = plat.y + 10 + 500 * fall * fall;
      const floor = groundTopAt(world.level.ground, x) ?? world.cameraY + 400;
      if (y < floor) drawCell(ctx, sprites['rain-drip'], t < 0.5 ? 0 : 4, 0, 4, 7, x, y, { alpha: night });
    }
  }
}

// 비를 맞는 주인공: 등과 머리에서 잘게 튄다
function drawHeroSplash(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, night: number): void {
  'worklet';
  const player = world.player;
  if (world.phase !== 'running' || player.mode !== 'normal' || !player.onGround) return;
  const top = rainTop(world, player.x);
  if (top !== null && top < player.y - 40) return;
  for (let k = 0; k < 4; k++) {
    const clock = world.time * 5.2 + k * 0.27;
    const turn = Math.floor(clock);
    const frame = Math.floor((clock - turn) * 4);
    const side = pick(k, turn) - 0.5;
    drawFrame(ctx, sprites['rain-splash'], frame, SPLASH_FRAMES, player.x + side * 30, player.y - 22 - (side * player.facing > 0 ? 4 : 0), { alpha: 0.85 * night, scale: 1 });
  }
}

// 주인공·땅 위의 비 (화면 기준 좌표에서 부른다)
export function drawRain(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites, night: number): void {
  'worklet';
  if (night <= 0) return;
  const { canvas, paint } = ctx;
  // 밤의 어두운 푸른빛
  fillBox(ctx, { x: -140, y: -700, width: JUNGLE_WORLD_SIZE.width + 280, height: 1400 }, `rgba(16, 24, 74, ${0.24 * night})`);
  paint.setAntiAlias(false);
  canvas.save();
  canvas.translate(-world.cameraX, -world.cameraY);
  drawWetGround(ctx, world, sprites, night);
  drawDrips(ctx, world, sprites, night);
  drawSplashes(ctx, world, sprites, night);
  drawHeroSplash(ctx, world, sprites, night);
  canvas.restore();
  // 바닥에 깔려 흘러가는 물안개
  tileArea(ctx, sprites['rain-mist'], -140, 0, JUNGLE_WORLD_SIZE.width + 140, 1, -world.cameraX * 0.7 - world.time * 16, 178 - world.cameraY * 0.4, false, 0.8 * night);
  // 앞 레이어: 주인공 앞으로 내리는 비
  drawRainLayer(ctx, sprites['rain-front'], world.time, FRONT_FPS, -world.cameraX, -world.cameraY, night);
  paint.setAntiAlias(true);
}
