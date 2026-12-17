import type { TouchInput } from '../action/touch-input';
import { fallAndLand, wrapAround } from './body';
import { BUBBLE_WORLD_SIZE, COYOTE_SECONDS, JUMP_BUFFER_SECONDS, JUMP_SPEED, MOVE_SPEED, OTTER_HEIGHT, OTTER_WIDTH, TILE } from './physics';
import type { BubbleEvent, BubbleWorld } from './world';

// 해달 움직임 (worklet): ← → 이동, 점프, 그리고 body.ts의 중력·발판·천장·아래로 떨어지면 위에서 나오기

const HALF = OTTER_WIDTH / 2;
// 양쪽 벽(맨 바깥 칸) 안쪽에서만 움직인다
const MIN_X = TILE + HALF;
const MAX_X = BUBBLE_WORLD_SIZE.width - TILE - HALF;

// 좌우: 누르고 있는 쪽으로 일정 속도 (둘 다 누르면 멈춤), 바라보는 쪽을 바꾼다
function moveSideways(world: BubbleWorld, dt: number, touch: TouchInput): void {
  'worklet';
  const otter = world.otter;
  const direction = (touch.right ? 1 : 0) - (touch.left ? 1 : 0);
  otter.vx = direction * MOVE_SPEED;
  if (direction !== 0) otter.facing = direction > 0 ? 1 : -1;
  otter.x = Math.min(MAX_X, Math.max(MIN_X, otter.x + otter.vx * dt));
  otter.walkTime = direction !== 0 && otter.grounded ? otter.walkTime + dt : 0;
}

// 점프: 누른 것을 잠깐 기억했다가, 땅에 있거나 막 떠났으면 뛴다
function tryJump(world: BubbleWorld, dt: number, touch: TouchInput, events: BubbleEvent[]): void {
  'worklet';
  const otter = world.otter;
  otter.jumpBuffer = touch.jumpPresses > 0 ? JUMP_BUFFER_SECONDS : Math.max(0, otter.jumpBuffer - dt);
  if (otter.jumpBuffer <= 0) return;
  if (!otter.grounded && otter.airTime > COYOTE_SECONDS) return;
  otter.vy = -JUMP_SPEED;
  otter.grounded = false;
  otter.airTime = COYOTE_SECONDS + 1;
  otter.jumpBuffer = 0;
  events.push({ type: 'jump' });
}

export function moveOtter(world: BubbleWorld, dt: number, touch: TouchInput, events: BubbleEvent[]): void {
  'worklet';
  moveSideways(world, dt, touch);
  tryJump(world, dt, touch, events);
  fallAndLand(world.map, world.otter, HALF, OTTER_HEIGHT, dt);
  wrapAround(world.otter, OTTER_HEIGHT);
}
