import type { CarryKind, JungleWorld } from './world';

// 부딪힌 자리에서 번쩍이는 별과 멧돼지 들이받기 동작 시간 (worklet, 2027-01-01). 그림은 draw-impacts.ts, draw-riding.ts

// 들이받는 순간 화면이 아주 잠깐 멈칫하는 시간 (그동안 버튼을 누르면 바로 풀린다)
const HIT_STOP_SECONDS = 0.06;
// 들이받기: 고개를 숙여 박고(BUTT_DOWN) 치켜든다
export const BUTT_SECONDS = 0.32;
export const BUTT_DOWN_SECONDS = 0.13;
// 별이 사라지는 시간: 들이받기는 크게 퍼지고, 밟기는 작게 번쩍인다
export const RAM_BURST_SECONDS = 0.38;
export const STOMP_BURST_SECONDS = 0.16;
// 별이 나는 자리 (멧돼지 코앞, 땅에서 높이)와 멧돼지를 따라가는 정도
const RAM_REACH = 30;
const RAM_HEIGHT = 14;
const RAM_FOLLOW = 0.73;

export function addRamImpact(world: JungleWorld): void {
  'worklet';
  const player = world.player;
  world.impacts.push({ x: player.x + player.facing * RAM_REACH, y: player.y - RAM_HEIGHT, vx: player.vx * RAM_FOLLOW, time: 0, big: true, wall: 'none' });
  world.buttTime = BUTT_SECONDS;
  world.hitStop = HIT_STOP_SECONDS;
}

export function addStompImpact(world: JungleWorld, x: number, y: number): void {
  'worklet';
  world.impacts.push({ x, y, vx: 0, time: 0, big: false, wall: 'none' });
}

// 절벽 벽이 뚫릴 때: 번쩍이는 별과 흰 연기, 통으로 뚫었으면 쇳조각·나무 조각도
export const WALL_SMOKE_SECONDS = 0.74;

export function addWallImpact(world: JungleWorld, x: number, y: number, by: CarryKind | null): void {
  'worklet';
  world.impacts.push({ x, y, vx: 0, time: 0, big: true, wall: by === null ? 'smoke' : by === 'iron' ? 'iron' : 'wood' });
}

export function clearImpacts(world: JungleWorld): void {
  'worklet';
  world.impacts = [];
  world.buttTime = 0;
  world.hitStop = 0;
}

export function updateImpacts(world: JungleWorld, dt: number): void {
  'worklet';
  world.buttTime = Math.max(0, world.buttTime - dt);
  for (let i = world.impacts.length - 1; i >= 0; i--) {
    const spot = world.impacts[i];
    spot.time += dt;
    if (world.hitStop <= 0) spot.x += spot.vx * dt;
    if (spot.time >= (spot.wall !== 'none' ? WALL_SMOKE_SECONDS : spot.big ? RAM_BURST_SECONDS : STOMP_BURST_SECONDS)) world.impacts.splice(i, 1);
  }
}
