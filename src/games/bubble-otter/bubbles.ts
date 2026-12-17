import { spawnBurst } from '../action/particles';
import type { EnemyKind } from './enemies';
import {
  BUBBLE_DRAG,
  BUBBLE_FLOAT_START_SPEED,
  BUBBLE_LIFE_SECONDS,
  BUBBLE_RADIUS,
  BUBBLE_RISE_SPEED,
  BUBBLE_SHOOT_SPEED,
  BUBBLE_WORLD_SIZE,
  MAX_BUBBLES,
  OTTER_HEIGHT,
  SHOOT_COOLDOWN_SECONDS,
  TILE,
} from './physics';
import { fireJet } from './water-cannon';
import type { BubbleEvent, BubbleWorld } from './world';

// 방울 (worklet): 쏘기, 날아가다 떠오르기, 천장 아래 머물기, 저절로 터지기

// 날아가는 중 / 떠 있는 중
export type BubbleState = 'shooting' | 'floating';

export type Bubble = {
  x: number;
  y: number;
  vx: number;
  state: BubbleState;
  // 쏜 뒤 흐른 시간 (BUBBLE_LIFE_SECONDS가 되면 터짐)
  age: number;
  // 흔들림 무늬를 방울마다 다르게
  wobble: number;
  // 갇힌 적 (없으면 null), 화가 난 적이었는지, 갇힌 때의 age (capture.ts)
  captive: EnemyKind | null;
  captiveAngry: boolean;
  trappedAt: number;
};

const POP_COLORS = ['#e8f7ff', '#bfe7ff', '#ffffff'];

// 벽 안쪽, 천장 아래에서만 움직인다
const MIN_X = TILE + BUBBLE_RADIUS;
const MAX_X = BUBBLE_WORLD_SIZE.width - TILE - BUBBLE_RADIUS;
const MIN_Y = TILE + BUBBLE_RADIUS + 2;

// 방울 하나를 터뜨린다 (조각을 튀기고 사건을 남김). 목록에서 빼는 것은 부르는 쪽이 한다
export function popBubble(world: BubbleWorld, bubble: Bubble, events: BubbleEvent[]): void {
  'worklet';
  spawnBurst(world.particles, {
    x: bubble.x,
    y: bubble.y,
    count: 10,
    colors: POP_COLORS,
    speed: 140,
    upward: false,
    size: 3,
    life: 0.35,
    gravity: false,
  });
  events.push({ type: 'pop' });
}

// 쏘기 버튼: 간격이 지났으면 해달 입 앞에서 바라보는 쪽으로 쏜다. 물대포가 남아 있으면 방울 대신 물대포
export function shootBubble(world: BubbleWorld, shootPresses: number, dt: number, events: BubbleEvent[]): void {
  'worklet';
  world.shootCooldown = Math.max(0, world.shootCooldown - dt);
  if (shootPresses <= 0 || world.shootCooldown > 0) return;
  if (world.cannonShots > 0) {
    fireJet(world, events);
    world.shootCooldown = SHOOT_COOLDOWN_SECONDS;
    return;
  }
  if (world.bubbles.length >= MAX_BUBBLES) return;
  const otter = world.otter;
  world.bubbles.push({
    x: Math.min(MAX_X, Math.max(MIN_X, otter.x + otter.facing * 14)),
    y: otter.y - OTTER_HEIGHT / 2 - 2,
    vx: otter.facing * BUBBLE_SHOOT_SPEED,
    state: 'shooting',
    age: 0,
    wobble: world.time * 3.7,
    captive: null,
    captiveAngry: false,
    trappedAt: 0,
  });
  world.shootCooldown = SHOOT_COOLDOWN_SECONDS;
  events.push({ type: 'shoot' });
}

// 방울 하나 움직이기: 날아가다 느려지면(또는 벽에 닿으면) 떠오르고, 천장 아래에서 살짝 흔들리며 머문다
function moveBubble(bubble: Bubble, dt: number): void {
  'worklet';
  bubble.age += dt;
  if (bubble.state === 'shooting') {
    const speed = Math.max(0, Math.abs(bubble.vx) - BUBBLE_DRAG * dt);
    bubble.vx = Math.sign(bubble.vx) * speed;
    bubble.x += bubble.vx * dt;
    const hitWall = bubble.x <= MIN_X || bubble.x >= MAX_X;
    bubble.x = Math.min(MAX_X, Math.max(MIN_X, bubble.x));
    if (speed <= BUBBLE_FLOAT_START_SPEED || hitWall) {
      bubble.state = 'floating';
      bubble.vx = 0;
    }
    return;
  }
  bubble.y = Math.max(MIN_Y, bubble.y - BUBBLE_RISE_SPEED * dt);
  bubble.x = Math.min(MAX_X, Math.max(MIN_X, bubble.x + Math.sin(bubble.age * 2 + bubble.wobble) * 8 * dt));
}

// 모든 방울 움직이기, 시간이 다 된 빈 방울은 터뜨린다 (적이 갇힌 방울은 capture.ts가 빠져나오게 한다)
export function updateBubbles(world: BubbleWorld, dt: number, events: BubbleEvent[]): void {
  'worklet';
  const alive: Bubble[] = [];
  for (const bubble of world.bubbles) {
    moveBubble(bubble, dt);
    if (bubble.captive === null && bubble.age >= BUBBLE_LIFE_SECONDS) {
      popBubble(world, bubble, events);
      continue;
    }
    alive.push(bubble);
  }
  world.bubbles = alive;
}
