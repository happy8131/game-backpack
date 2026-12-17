import { BUBBLE_WORLD_SIZE, SPIKE_GRAVITY, SPIKE_LIFE_SECONDS, TILE } from './physics';
import type { BubbleWorld } from './world';

// 보스가 쏘는 것 (worklet): 성게 가시(포물선), 먹물(곧게 날아감), 물방울(떨어짐).
// 바닥에 닿거나 시간이 지나거나 벽 밖으로 나가면 사라진다.
// 중력이 있는 것(가시·물방울)은 떨어지는 동안만 해달을 아프게 한다 (damage.ts)
export type SpikeKind = 'spike' | 'ink' | 'drop';

export type Spike = { kind: SpikeKind; x: number; y: number; vx: number; vy: number; age: number; gravity: number };

// 해달 쪽으로 count개를 부채꼴처럼 던진다 (가운데 공이 해달 근처에 떨어지도록)
export function throwSpikes(world: BubbleWorld, fromX: number, fromY: number, targetX: number, count: number): void {
  'worklet';
  const flight = 1.1;
  const baseVx = (targetX - fromX) / flight;
  const baseVy = -SPIKE_GRAVITY * flight * 0.45;
  for (let index = 0; index < count; index += 1) {
    const spread = index - (count - 1) / 2;
    world.spikes.push({
      kind: 'spike',
      x: fromX,
      y: fromY,
      vx: baseVx + spread * 55,
      vy: baseVy - Math.abs(spread) * 30,
      age: 0,
      gravity: SPIKE_GRAVITY,
    });
  }
}

// 먹물: 목표 쪽으로 곧게 count발 (가운데가 목표, 양옆으로 벌어짐)
export function shootInk(world: BubbleWorld, fromX: number, fromY: number, targetX: number, targetY: number, count: number): void {
  'worklet';
  const speed = 150;
  const base = Math.atan2(targetY - fromY, targetX - fromX);
  for (let index = 0; index < count; index += 1) {
    const angle = base + (index - (count - 1) / 2) * 0.32;
    world.spikes.push({
      kind: 'ink',
      x: fromX,
      y: fromY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      gravity: 0,
    });
  }
}

// 물방울: 가로로 고르게 count개를 위에서 떨어뜨린다 (사이사이 피할 틈이 있다)
export function dropRain(world: BubbleWorld, fromY: number, count: number, shift: number): void {
  'worklet';
  const inner = BUBBLE_WORLD_SIZE.width - TILE * 2;
  const gap = inner / count;
  for (let index = 0; index < count; index += 1) {
    world.spikes.push({
      kind: 'drop',
      x: TILE + gap * (index + 0.5) + shift,
      y: fromY,
      vx: 0,
      vy: 10,
      age: 0,
      gravity: SPIKE_GRAVITY * 0.5,
    });
  }
}

const FLOOR_Y = BUBBLE_WORLD_SIZE.height - TILE;

export function updateSpikes(world: BubbleWorld, dt: number): void {
  'worklet';
  const kept: Spike[] = [];
  for (const spike of world.spikes) {
    spike.age += dt;
    spike.vy += spike.gravity * dt;
    spike.x += spike.vx * dt;
    spike.y += spike.vy * dt;
    const gone =
      spike.y >= FLOOR_Y ||
      spike.y < 0 ||
      spike.age >= SPIKE_LIFE_SECONDS * (spike.kind === 'ink' ? 1.6 : 1) ||
      spike.x < TILE ||
      spike.x > BUBBLE_WORLD_SIZE.width - TILE;
    if (!gone) kept.push(spike);
  }
  world.spikes = kept;
}
