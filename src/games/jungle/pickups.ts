import type { JungleWorld } from './world';

// 아이템을 먹은 자리에서 터지는 빛 고리와 별 (worklet, 그림은 draw-items.ts)
export const PICKUP_SECONDS = 0.42;

export function addPickup(world: JungleWorld, x: number, y: number): void {
  'worklet';
  world.pickups.push({ x, y, time: 0 });
}

export function updatePickups(world: JungleWorld, dt: number): void {
  'worklet';
  for (let i = world.pickups.length - 1; i >= 0; i--) {
    world.pickups[i].time += dt;
    if (world.pickups[i].time >= PICKUP_SECONDS) world.pickups.splice(i, 1);
  }
}
