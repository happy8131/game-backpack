import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { courseToScreenX } from './obstacles';
import { CLOUD_SHAKE, CLOUD_THICKNESS, RUNNER_WORLD_SIZE } from './physics';
import { SCENERY_PALETTES, type SceneryPalette } from './scenery-themes';
import { cloudTop } from './terrain';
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

// 기둥 구간의 떠 있는 발판: 땅과 같은 흙·풀 색의 작은 흙섬 (윗면 풀, 아래로 좁아지는 흙)
function drawIslandLedge(ctx: DrawContext, x: number, top: number, width: number, palette: SceneryPalette): void {
  'worklet';
  const body = top + CLOUD_THICKNESS - 6;
  fillBox(ctx, { x, y: top + 4, width, height: CLOUD_THICKNESS - 10 }, palette.dirt);
  fillPolygon(ctx, [[x, body], [x + width, body], [x + width * 0.7, body + ISLAND_DEPTH], [x + width * 0.3, body + ISLAND_DEPTH]], palette.dirt);
  fillBox(ctx, { x: x + width * 0.4, y: body + 4, width: Math.max(8, width * 0.2), height: 5 }, palette.dirtStripe);
  fillBox(ctx, { x: x - 3, y: top, width: width + 6, height: 11 }, palette.grass, 5);
}

export function drawClouds(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  for (const cloud of world.clouds) {
    let x = courseToScreenX(world, cloud.x);
    if (x > RUNNER_WORLD_SIZE.width + 20 || x + cloud.width < -20) continue;
    const top = cloudTop(cloud, world.time);
    if (top > world.camera + RUNNER_WORLD_SIZE.height) continue;
    if (cloud.stone) {
      drawIslandLedge(ctx, x, top, cloud.width, SCENERY_PALETTES[world.theme]);
      continue;
    }
    const crumbly = cloud.crumbleDelay >= 0;
    // 밟은 뒤 무너지기 전까지 흔들린다
    if (crumbly && cloud.crumbleTime >= 0 && cloud.dropSpeed === 0) {
      x += Math.sin(world.time * 60) * CLOUD_SHAKE;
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
    if (cloud.moving) {
      const flap = Math.sin(world.time * 14) * 3;
      fillCircle(ctx, { x: x + 10, y: top + CLOUD_THICKNESS + flap, radius: 5 }, COLORS.wing);
      fillCircle(ctx, { x: x + width - 10, y: top + CLOUD_THICKNESS - flap, radius: 5 }, COLORS.wing);
    }
  }
}
