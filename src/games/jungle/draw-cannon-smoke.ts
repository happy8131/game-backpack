import type { DrawContext } from '../action/drawing';
import { SHOT_SECONDS, TRAIL_SECONDS } from './cannon-smoke';
import { DOT, drawCell, drawFrame } from './dots';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 대포통 불꽃과 연기 그리기 (worklet, 2027-01-01). 연기 뭉치 그림은 가로 12칸(나이), 세로 크기 셋 + 날 때 남는 조각
// 만드는 도구: preview/jungle/codixel/tools/stage/barrel/export.js

const CELL = 40;
const AGES = 12;
const TRAIL_ROW = 3;
const FLASH_FRAMES = 6;
const FLASH_STEP = 0.05;
// 뭉치마다: 늦게 나오는 시간, 사는 시간, 앞으로 가는 거리(점), 옆으로 퍼지는 정도, 크기 줄
const PUFFS: readonly (readonly [number, number, number, number, number])[] = [
  [0.058, 0.503, 10.5, 0.19, 0], [0.075, 0.588, 32.2, -0.48, 1], [0.051, 0.62, 30.4, -0.47, 2], [0.026, 0.603, 35.9, 0.38, 0],
  [0.052, 0.655, 16, -0.07, 0], [0.033, 0.65, 34, 0.19, 1], [0.044, 0.583, 32.9, 0.33, 2], [0.014, 0.62, 18.2, -0.34, 2],
  [0.029, 0.528, 17.8, 0.29, 0], [0, 0.602, 42.3, 0.41, 1], [0.007, 0.529, 7.5, 0.14, 2], [0.022, 0.541, 12.2, 0.5, 2],
];

function drawPuff(ctx: DrawContext, sprites: JungleSprites, row: number, age: number, x: number, y: number): void {
  'worklet';
  if (age < 0 || age >= 1) return;
  drawCell(ctx, sprites['cannon-puff'], Math.floor(age * AGES) * CELL, row * CELL, CELL, CELL, x - CELL / 2 / DOT, y - CELL / 2 / DOT);
}

export function drawCannonSmoke(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < world.cannonPuffs.length; i++) {
    const spot = world.cannonPuffs[i];
    if (spot.kind === 'trail') {
      const age = spot.time / TRAIL_SECONDS;
      drawPuff(ctx, sprites, TRAIL_ROW, age, spot.x, spot.y - 3 * age);
      continue;
    }
    if (spot.time >= SHOT_SECONDS) continue;
    const ca = Math.cos(spot.angle);
    const sa = Math.sin(spot.angle);
    for (let k = 0; k < PUFFS.length; k++) {
      const [late, life, reach, side, row] = PUFFS[k];
      const age = (spot.time - late) / life;
      if (age < 0) continue;
      const ease = 1 - (1 - Math.min(1, age)) * (1 - Math.min(1, age));
      const ahead = (reach * ease) / DOT;
      const aside = (side * (14 + 30 * ease)) / DOT;
      drawPuff(ctx, sprites, row, age, spot.x + ca * ahead - sa * aside, spot.y + sa * ahead + ca * aside - (12 * age) / DOT);
    }
    const flash = Math.floor(spot.time / FLASH_STEP);
    if (flash < FLASH_FRAMES) drawFrame(ctx, sprites['hit-burst'], flash, FLASH_FRAMES, spot.x, spot.y);
  }
  ctx.paint.setAntiAlias(true);
}
