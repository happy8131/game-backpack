import type { Boss, SkyShooterWorld } from '../world';
import { muzzleY, spread, twinGuns, wall } from './patterns';
import type { BossSpec } from './types';

// 쌍포형 (3·6스테이지): 1단계 양쪽 조준(3번에 1번 3갈래) → 2단계 양쪽 조준 + 빈틈 하나 있는 탄막 벽 (worklet)

export const TWIN_SPEC: BossSpec = { sway: { amplitude: 110, speed: 1.1 }, stages: 2 };
export const TWIN_GUN_OFFSET = 42;

export function twinAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;
  twinGuns(world, boss, TWIN_GUN_OFFSET, speed);
  if (boss.stage === 1 && boss.shotCount % 3 === 2) spread(world, boss.x, muzzleY(boss), 3, 0.7, speed * 0.85);
  if (boss.stage >= 2 && boss.shotCount % 2 === 1) wall(world, boss, 11, speed * 0.8);
}
