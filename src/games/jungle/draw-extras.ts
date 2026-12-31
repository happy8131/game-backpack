import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { SEED_RADIUS } from './enemy-specs';
import { JUNGLE_WORLD_SIZE } from './physics';
import type { JungleWorld } from './world';

// 씨앗·보너스 방 남은 시간 (코드 그림)

export function drawSeeds(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.seeds.length; i++) {
    const seed = world.seeds[i];
    fillCircle(ctx, { x: seed.x, y: seed.y, radius: SEED_RADIUS }, '#6b4a1e');
    fillCircle(ctx, { x: seed.x - 1, y: seed.y - 1, radius: 1.4 }, '#c9a06a');
  }
}

// 보너스 방 남은 시간 막대 (화면 기준)
export function drawBonusTimer(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  if (world.bonusRoom < 0) return;
  const total = world.level.bonusRooms[world.bonusRoom].seconds;
  const width = 150;
  const x = (JUNGLE_WORLD_SIZE.width - width) / 2;
  fillBox(ctx, { x: x - 3, y: 8, width: width + 6, height: 12 }, 'rgba(0,0,0,0.45)', 6);
  fillBox(ctx, { x, y: 11, width: Math.max(0, (width * world.bonusTime) / total), height: 6 }, '#ffd23f', 3);
}
