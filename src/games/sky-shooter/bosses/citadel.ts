import type { Boss, SkyShooterEvent, SkyShooterWorld } from '../world';
import { fortressAttack } from './fortress';
import { startLaser, updateLaserBoss } from './laser';
import { muzzleY, spread, updateStream, wall } from './patterns';
import type { BossSpec } from './types';

// 최종 요새 강화판 (12스테이지 최종 보스) (worklet).
// - 1~3단계: 8스테이지 요새와 같은 공격 (부채꼴·양쪽 조준 → 원형·연사 → 3갈래 나선 + 부채꼴·탄막 벽)
// - 4단계(체력 마지막 1/4): 레이저형의 양쪽 레이저 2줄을 섞는다. 세 번에 한 번 레이저, 그 사이에 넓은 부채꼴과 탄막 벽.
//   최종 보스라서 레이저가 켜져 있는 동안에도 3갈래 나선은 계속 흐른다 (다른 공격은 쉰다)

export const CITADEL_SPEC: BossSpec = { sway: { amplitude: 70, speed: 0.5 }, stages: 4 };
const LASER_STAGE = 4;

export function citadelAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  if (boss.stage < LASER_STAGE) {
    fortressAttack(world, boss);
    return;
  }
  const speed = world.config.boss.bulletSpeed;
  const turn = boss.shotCount % 3;
  if (turn === 0) startLaser(boss);
  else if (turn === 1) spread(world, boss.x, muzzleY(boss), 9, 1.4, speed);
  else wall(world, boss, 13, speed * 0.85);
}

// 3단계부터 3갈래 나선
export function citadelStreamArms(boss: Boss): number {
  'worklet';
  return boss.stage >= 3 ? 3 : 0;
}

// 4단계부터 레이저를 겨누느라 부드럽게 미끄러진다. 레이저가 켜져 있으면 true
export function updateCitadel(
  world: SkyShooterWorld,
  boss: Boss,
  swayX: number,
  dt: number,
  events: SkyShooterEvent[]
): boolean {
  'worklet';
  if (boss.stage < LASER_STAGE) {
    boss.x = swayX;
    return false;
  }
  const lasering = updateLaserBoss(world, boss, swayX, dt, events);
  if (lasering) updateStream(world, boss, citadelStreamArms(boss), dt);
  return lasering;
}
