import type { Boss, SkyShooterWorld } from '../world';
import { muzzleY, spread, startBurst } from './patterns';
import type { BossSpec } from './types';

// 대포형 (1·4스테이지): 1단계 부채꼴 5발 → 2단계 넓은 부채꼴 7발과 조준 연사를 번갈아 (worklet)

export const CANNON_SPEC: BossSpec = { sway: { amplitude: 100, speed: 0.8 }, stages: 2 };

export function cannonAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;
  const y = muzzleY(boss);
  if (boss.stage === 1) spread(world, boss.x, y, 5, 0.9, speed);
  else if (boss.shotCount % 2 === 0) spread(world, boss.x, y, 7, 1.2, speed);
  else startBurst(boss, 4);
}
