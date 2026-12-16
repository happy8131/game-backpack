import type { Boss, SkyShooterWorld } from '../world';
import { muzzleY, ring, spread, startBurst, twinGuns, wall } from './patterns';
import type { BossSpec } from './types';

// 요새 (최종 보스, 8·12스테이지): 1단계 부채꼴과 양쪽 조준 → 2단계 원형과 연사 → 3단계 3갈래 나선 + 부채꼴과 탄막 벽 (worklet)

export const FORTRESS_SPEC: BossSpec = { sway: { amplitude: 70, speed: 0.5 }, stages: 3 };
export const FORTRESS_GUN_OFFSET = 62;

export function fortressAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;
  const y = muzzleY(boss);
  const even = boss.shotCount % 2 === 0;
  if (boss.stage === 1) {
    if (even) spread(world, boss.x, y, 7, 1.1, speed);
    else twinGuns(world, boss, FORTRESS_GUN_OFFSET, speed * 1.1);
  } else if (boss.stage === 2) {
    ring(world, boss, 16, boss.shotCount * 0.2, speed * 0.8);
    startBurst(boss, 3);
  } else if (even) {
    spread(world, boss.x, y, 9, 1.4, speed);
  } else {
    wall(world, boss, 13, speed * 0.85);
  }
}

// 3단계부터 3갈래 나선
export function fortressStreamArms(boss: Boss): number {
  'worklet';
  return boss.stage >= 3 ? 3 : 0;
}
