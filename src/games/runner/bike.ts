import { BIKE_SPIN_SPEED, ITEM_GRAVITY, PLAYER_SIZE } from './physics';
import type { RunnerEvent, RunnerWorld } from './world';

// 전기자전거 (worklet, 2026-12-19 18-5b): 타기, 맞아서 잃기, 날아가는 자전거.
// 타고 있을 때 움직임은 player.ts의 walkPlayer, 맞았을 때 처리는 damage.ts

// 전기자전거에 탄다 (이미 타고 있으면 그대로)
export function mountBike(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  world.bike = true;
  events.push({ type: 'bike' });
}

// 자전거를 탄 채 맞음: 쓰러지는 대신 자전거만 날아가고 잠깐 무적
export function loseBike(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  world.bike = false;
  world.flyingBike = { x: world.distance + PLAYER_SIZE.width / 2, y: world.player.y - 12, vx: -140 * world.facing, vy: -420, spin: 0 };
  events.push({ type: 'bikeLost' });
}

// 날아가는 자전거 (그림만, 화면 아래로 떨어지면 사라짐)
export function updateFlyingBike(world: RunnerWorld, dt: number): void {
  'worklet';
  const bike = world.flyingBike;
  if (bike === null) return;
  bike.vy += ITEM_GRAVITY * dt;
  bike.x += bike.vx * dt;
  bike.y += bike.vy * dt;
  bike.spin += BIKE_SPIN_SPEED * dt;
  if (bike.y > world.camera + 700) world.flyingBike = null;
}
