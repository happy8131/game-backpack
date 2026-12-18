import type { Boss, SkyShooterWorld } from '../world';
import { muzzleY, spread, startBurst } from './patterns';
import type { BossSpec } from './types';

// 대포형 (1·4스테이지): 1단계 부채꼴 7발(3번에 1번 조준 연사) → 2단계 넓은 부채꼴 9발과 조준 연사 6발을 번갈아 (worklet)
// (2026-12-18: 초반 보스도 총알을 더 뿌리게 5발 → 7발, 7발 → 9발, 연사 4 → 6)

export const CANNON_SPEC: BossSpec = { sway: { amplitude: 100, speed: 0.8 }, stages: 2 };

export function cannonAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;
  const y = muzzleY(boss);
  if (boss.stage === 1) {
    if (boss.shotCount % 3 === 2) startBurst(boss, 4);
    else spread(world, boss.x, y, 7, 1.0, speed);
  } else if (boss.shotCount % 2 === 0) spread(world, boss.x, y, 9, 1.3, speed);
  else startBurst(boss, 6);
}
