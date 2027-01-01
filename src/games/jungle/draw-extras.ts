import { fillBox, type DrawContext } from '../action/drawing';
import { drawFrame } from './dots';
import { JUNGLE_WORLD_SIZE } from './physics';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 앵무새가 뱉는 해바라기씨(도트, 2027-01-01)와 보너스 방 남은 시간(코드 그림)

// 날아가며 도는 여덟 칸, 초당 넘기는 칸 수
const SEED_FRAMES = 8;
const SEED_SPIN = 14;

export function drawSeeds(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const step = Math.floor(world.time * SEED_SPIN) % SEED_FRAMES;
  ctx.paint.setAntiAlias(false);
  for (let i = 0; i < world.seeds.length; i++) {
    const seed = world.seeds[i];
    drawFrame(ctx, sprites['item-seed'], seed.vx < 0 ? SEED_FRAMES - 1 - step : step, SEED_FRAMES, seed.x, seed.y);
  }
  ctx.paint.setAntiAlias(true);
}

// 보너스 방 남은 시간 막대 (화면 기준)
export function drawBonusTimer(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  if (world.bonusRoom < 0) return;
  const total = world.level.bonusRooms[world.bonusRoom].seconds;
  if (total === undefined) return;
  const width = 150;
  const x = (JUNGLE_WORLD_SIZE.width - width) / 2;
  fillBox(ctx, { x: x - 3, y: 8, width: width + 6, height: 12 }, 'rgba(0,0,0,0.45)', 6);
  fillBox(ctx, { x, y: 11, width: Math.max(0, (width * world.bonusTime) / total), height: 6 }, '#ffd23f', 3);
}
