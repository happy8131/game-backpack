import type { Boss, SkyShooterWorld } from '../world';
import { muzzleY, spread, twinGuns, wall } from './patterns';
import type { BossSpec } from './types';

// 쌍포형 (3·6스테이지): 1단계 양쪽 조준(2번에 1번 가운데 5갈래) → 2단계 양쪽 조준 + 빈틈 하나 있는 탄막 벽과 5갈래를 번갈아 (worklet)
// (2026-12-18: 초반 보스도 총알을 더 뿌리게 3번에 1번 3갈래 → 2번에 1번 5갈래, 2단계에 5갈래 추가)

export const TWIN_SPEC: BossSpec = { sway: { amplitude: 110, speed: 1.1 }, stages: 2 };
export const TWIN_GUN_OFFSET = 42;

export function twinAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;
  twinGuns(world, boss, TWIN_GUN_OFFSET, speed);
  if (boss.shotCount % 2 === 0) spread(world, boss.x, muzzleY(boss), 5, 0.8, speed * 0.85);
  else if (boss.stage >= 2) wall(world, boss, 11, speed * 0.8);
}
