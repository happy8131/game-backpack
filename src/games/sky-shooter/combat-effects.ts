import { spawnBurst } from '../action/particles';
import { spawnRing } from '../action/rings';
import type { SkyShooterWorld } from './world';

// 맞히고 부술 때의 효과 (worklet): 폭발, 불똥. 적·보스 충돌 처리에서 함께 쓴다

const FIRE_COLORS = ['#ffd23f', '#f76b15', '#ffffff'] as const;
const SPARK_COLORS = ['#ffffff', '#ffe066'] as const;
export const RING_COLOR = '#ffe8a3';

// 폭발: 불꽃 조각 + 기체 색 파편(크고 오래 남음) + 충격파 고리
export function explode(world: SkyShooterWorld, x: number, y: number, color: string, scale: number): void {
  'worklet';
  spawnBurst(world.particles, {
    x, y, count: Math.round(12 * scale), colors: FIRE_COLORS, speed: 200 * Math.sqrt(scale),
    upward: false, size: 5, life: 0.45, gravity: false,
  });
  spawnBurst(world.particles, {
    x, y, count: Math.round(6 * scale), colors: [color], speed: 150 * Math.sqrt(scale),
    upward: false, size: 7, life: 0.7, gravity: true,
  });
  spawnRing(world.rings, x, y, 34 * Math.sqrt(scale), RING_COLOR, 0.35, 3);
}

// 총알이 맞은 자리에 작은 불똥
export function spark(world: SkyShooterWorld, x: number, y: number): void {
  'worklet';
  spawnBurst(world.particles, {
    x, y, count: 3, colors: SPARK_COLORS, speed: 120, upward: true, size: 3, life: 0.2, gravity: false,
  });
}
