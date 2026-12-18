import { spawnBurst } from '../action/particles';
import { spawnRing } from '../action/rings';
import {
  HEART_DROP_CHANCE,
  ITEM_FALL_SPEED,
  ITEM_PICKUP_RADIUS,
  ITEM_SIZE,
  ITEM_SWAY,
  MAX_HEARTS,
  MAX_POWER,
  POWER_DROP_CHANCE,
  POWER_DROP_PITY_KILLS,
  SKY_WORLD_SIZE,
  type EnemyKind,
} from './physics';
import type { SkyShooterEvent, SkyShooterWorld } from './world';

// 아이템 (worklet): 파워업과 하트. 적을 잡은 자리에서 떨어져 좌우로 살랑이며 천천히 내려오고,
// 내 비행기가 닿으면 먹는다. 화면 아래로 빠지면 사라진다. 떨어뜨리는 규칙은 physics.ts 아이템 설명 참고
export type ItemKind = 'power' | 'heart';

export type Item = {
  kind: ItemKind;
  // 흔들리기 전 가운데 x, 지금 위치, 나온 뒤 흐른 시간
  baseX: number;
  x: number;
  y: number;
  age: number;
};

// 3단계에서 파워업을 또 먹으면 주는 보너스 점수
export const MAX_POWER_BONUS = 300;

const POWER_COLORS = ['#ffe066', '#ffffff', '#ffb224'] as const;
const HEART_COLORS = ['#ff4d6d', '#ffffff', '#ffc2cf'] as const;

function spawnItem(world: SkyShooterWorld, kind: ItemKind, x: number, y: number): void {
  'worklet';
  // 화면 가장자리에서 흔들려도 안으로 들어오게
  const margin = ITEM_SIZE / 2 + ITEM_SWAY.amplitude;
  const baseX = Math.min(SKY_WORLD_SIZE.width - margin, Math.max(margin, x));
  world.items.push({ kind, baseX, x: baseX, y, age: 0 });
}

function hasItem(world: SkyShooterWorld, kind: ItemKind): boolean {
  'worklet';
  for (const item of world.items) if (item.kind === kind) return true;
  return false;
}

// 적을 잡은 자리(x, y)에서 아이템을 떨어뜨릴지 정한다 (combat.ts). 한 번에 하나만 떨어진다
export function maybeDropItem(world: SkyShooterWorld, kind: EnemyKind, x: number, y: number): void {
  'worklet';
  world.killsSincePower += 1;
  const powerDue =
    kind === 'elite' || world.killsSincePower >= POWER_DROP_PITY_KILLS || Math.random() < POWER_DROP_CHANCE;
  if (powerDue && !hasItem(world, 'power')) {
    world.killsSincePower = 0;
    spawnItem(world, 'power', x, y);
    return;
  }
  if (world.hearts < MAX_HEARTS && !world.heartDropped && world.heartCooldown <= 0 && Math.random() < HEART_DROP_CHANCE) {
    world.heartDropped = true;
    spawnItem(world, 'heart', x, y);
  }
}

// 먹은 아이템의 효과: 파워업은 단계를 올리고(3단계면 보너스 점수), 하트는 하나 채운다
function pickUp(world: SkyShooterWorld, item: Item, events: SkyShooterEvent[]): void {
  'worklet';
  const isPower = item.kind === 'power';
  spawnRing(world.rings, item.x, item.y, 40, isPower ? '#ffe066' : '#ff8fa3', 0.35, 3);
  spawnBurst(world.particles, {
    x: item.x, y: item.y, count: 10, colors: isPower ? POWER_COLORS : HEART_COLORS,
    speed: 160, upward: true, size: 4, life: 0.4, gravity: false,
  });
  if (isPower) {
    if (world.power >= MAX_POWER) world.score += MAX_POWER_BONUS;
    world.power = Math.min(MAX_POWER, world.power + 1);
    events.push({ type: 'powerUp', power: world.power });
  } else {
    world.hearts = Math.min(MAX_HEARTS, world.hearts + 1);
    events.push({ type: 'heal', hearts: world.hearts });
  }
}

// 아이템을 움직이고, 먹고, 화면 아래로 나간 것은 뺀다
export function updateItems(world: SkyShooterWorld, dt: number, events: SkyShooterEvent[]): void {
  'worklet';
  const kept: Item[] = [];
  const { x: px, y: py } = world.player;
  for (const item of world.items) {
    item.age += dt;
    item.y += ITEM_FALL_SPEED * dt;
    item.x = item.baseX + Math.sin(item.age * ITEM_SWAY.speed) * ITEM_SWAY.amplitude;
    const dx = item.x - px;
    const dy = item.y - py;
    if (dx * dx + dy * dy <= ITEM_PICKUP_RADIUS * ITEM_PICKUP_RADIUS) {
      pickUp(world, item, events);
      continue;
    }
    if (item.y < SKY_WORLD_SIZE.height + ITEM_SIZE) kept.push(item);
  }
  world.items = kept;
}
