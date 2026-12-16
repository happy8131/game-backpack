import type { Boss, SkyShooterWorld } from '../world';
import { ring } from './patterns';
import type { BossSpec } from './types';

// 회전형 (2·7스테이지): 1단계 도는 원형 12발 → 2단계 원형 14발 + 쉬지 않는 2갈래 나선 (worklet)

export const SPINNER_SPEC: BossSpec = { sway: { amplitude: 80, speed: 0.6 }, stages: 2 };

export function spinnerAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  ring(world, boss, boss.stage === 1 ? 12 : 14, boss.shotCount * 0.26, world.config.boss.bulletSpeed);
}

// 2단계부터 2갈래 나선
export function spinnerStreamArms(boss: Boss): number {
  'worklet';
  return boss.stage >= 2 ? 2 : 0;
}
