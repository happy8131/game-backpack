import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import type { Box } from '../action/collision';
import { courseToScreenX } from './obstacles';
import { groundTopAt } from './ground';
import { RUNNER_WORLD_SIZE } from './physics';
import { fillPolygonPattern, themeTint } from './draw-textures';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 구름 구간 아래 물 (땅을 덮어 그림)과 물에서 튀어 오르는 물고기

const COLORS = {
  surface: '#7cc4f5',
  water: '#2f7fd1',
  deep: '#1d5aa3',
  foam: '#ffffff',
  fish: '#e5484d',
  fishBelly: '#ffb4a8',
  fishFin: '#b3262b',
  fishEye: '#ffffff',
  fishPupil: '#1b2333',
  fishHit: '#f2a5a7',
};

// 물 무늬(tile-water) 한 장의 세계 높이, 물결이 흘러가는 빠르기
const WATER_TILE_HEIGHT = 56;
const WATER_FLOW = 14;

export function drawWater(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  const bottom = world.camera + RUNNER_WORLD_SIZE.height + 30;
  for (const water of world.waters) {
    const x = courseToScreenX(world, water.x);
    if (x > RUNNER_WORLD_SIZE.width || x + water.width < 0) continue;
    const ground = groundTopAt(world.ground, water.x + water.width / 2) ?? world.cameraBase;
    const top = ground + 8;
    const image = sprites['tile-water'];
    if (image !== null) {
      // 그림: 물 표면(거품 줄)을 top에 맞추고 아래는 무늬 끝 줄 색으로 채운다(clamp). 천천히 흐른다
      const box: [number, number][] = [[x, top - 4], [x + water.width, top - 4], [x + water.width, bottom], [x, bottom]];
      fillPolygonPattern(ctx, box, image, {
        x: -world.scroll + world.time * WATER_FLOW, y: top - 4, scale: WATER_TILE_HEIGHT / image.height(), tileY: 'clamp',
      });
      const tint = themeTint(world.theme);
      if (tint) fillPolygon(ctx, box, tint);
      continue;
    }
    fillBox(ctx, { x, y: ground, width: water.width, height: bottom - ground }, COLORS.water);
    fillBox(ctx, { x, y: top + 34, width: water.width, height: bottom - top - 34 }, COLORS.deep);
    fillBox(ctx, { x, y: top, width: water.width, height: 6 }, COLORS.surface);
    // 출렁이는 물결 (흰 거품)
    const shift = (world.time * 40) % 24;
    for (let wx = x - shift; wx < x + water.width - 8; wx += 24) {
      if (wx < x) continue;
      fillCircle(ctx, { x: wx + 6, y: top + 1, radius: 3 }, COLORS.foam);
    }
  }
}

// 물고기: 위쪽을 보고 튀어 오르고 떨어질 때는 아래를 본다 (물속에 있으면 그리지 않음)
export function drawFish(ctx: DrawContext, box: Box, hit: boolean, rising: boolean, surface: number): void {
  'worklet';
  if (box.y > surface + 4) return;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const dir = rising ? -1 : 1;
  const body = hit ? COLORS.fishHit : COLORS.fish;
  // 꼬리 (몸 뒤쪽)
  fillPolygon(ctx, [[cx, cy - dir * 6], [cx - 9, cy - dir * 17], [cx + 9, cy - dir * 17]], COLORS.fishFin);
  fillCircle(ctx, { x: cx, y: cy + dir * 2, radius: 11 }, body);
  fillCircle(ctx, { x: cx + 3, y: cy + dir * 3, radius: 6 }, COLORS.fishBelly);
  // 지느러미
  fillPolygon(ctx, [[cx - 10, cy], [cx - 17, cy + dir * 4], [cx - 10, cy + dir * 7]], COLORS.fishFin);
  // 눈 (머리 쪽)
  fillCircle(ctx, { x: cx + 4, y: cy + dir * 8, radius: 3.5 }, COLORS.fishEye);
  fillCircle(ctx, { x: cx + 5, y: cy + dir * 8.5, radius: 1.8 }, COLORS.fishPupil);
}
