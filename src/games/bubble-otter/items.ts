import { fallAndLand, wrapAround, type Body } from './body';
import { CANNON_DROP_CHANCE, CANNON_SHOTS, HEART_DROP_CHANCE, ITEM_LIFE_SECONDS, ITEM_SIZE, MAX_HEARTS, OTTER_HEIGHT, OTTER_WIDTH } from './physics';
import type { BubbleEvent, BubbleWorld } from './world';

// 아이템 (worklet): 물대포와 하트. 적을 잡을 때 가끔 떨어지고, 발판에 놓였다가 해달이 닿으면 먹는다
// - 물대포: 적을 잡을 때마다 15% 확률로 떨어진다. 연쇄로 2마리 이상 잡으면 꼭 떨어진다. 한 판에 하나
// - 하트: 하트가 3개 미만일 때 적을 잡으면 20% 확률로 떨어진다. 한 판에 하나
// 보스 판에서는 보스가 부른 부하를 잡을 때만 나온다 (보스 판에는 부하 말고 적이 없음)
export type ItemKind = 'cannon' | 'heart';

export type Item = Body & { kind: ItemKind; age: number };

function spawnItem(world: BubbleWorld, kind: ItemKind, x: number, y: number): void {
  'worklet';
  world.items.push({ kind, x, y, vy: -300, grounded: false, airTime: 0, age: 0 });
}

// 적을 kills마리 잡은 자리(x, y)에서 아이템을 떨어뜨릴지 정한다 (capture.ts, water-cannon.ts)
export function maybeDropItems(world: BubbleWorld, kills: number, x: number, y: number): void {
  'worklet';
  // 잡은 마리 수만큼 한 번씩 뽑는다
  const cannonChance = 1 - Math.pow(1 - CANNON_DROP_CHANCE, kills);
  if (!world.cannonDropped && (kills >= 2 || Math.random() < cannonChance)) {
    world.cannonDropped = true;
    spawnItem(world, 'cannon', x, y);
    return;
  }
  if (world.hearts < MAX_HEARTS && !world.heartDropped && Math.random() < HEART_DROP_CHANCE) {
    world.heartDropped = true;
    spawnItem(world, 'heart', x, y);
  }
}

// 떨어진 직전에는 바로 먹지 않는다 (튀어 오르는 모습을 보이게)
const PICKUP_DELAY_SECONDS = 0.4;

function touchesOtter(world: BubbleWorld, item: Item): boolean {
  'worklet';
  const otter = world.otter;
  return (
    Math.abs(item.x - otter.x) < (OTTER_WIDTH + ITEM_SIZE) / 2 &&
    item.y > otter.y - OTTER_HEIGHT &&
    item.y - ITEM_SIZE < otter.y
  );
}

// 아이템 움직이기, 먹기, 오래된 아이템 없애기
export function updateItems(world: BubbleWorld, dt: number, events: BubbleEvent[]): void {
  'worklet';
  const kept: Item[] = [];
  for (const item of world.items) {
    item.age += dt;
    fallAndLand(world.map, item, ITEM_SIZE / 2, ITEM_SIZE, dt);
    wrapAround(item, ITEM_SIZE);
    if (item.age >= PICKUP_DELAY_SECONDS && touchesOtter(world, item)) {
      if (item.kind === 'cannon') {
        world.cannonShots = CANNON_SHOTS;
        events.push({ type: 'cannon', shots: world.cannonShots });
      } else {
        world.hearts = Math.min(MAX_HEARTS, world.hearts + 1);
        events.push({ type: 'heal', hearts: world.hearts });
      }
      continue;
    }
    if (item.age < ITEM_LIFE_SECONDS) kept.push(item);
  }
  world.items = kept;
}
