import { angleTo, fireAngle, fireAt } from './bullets';
import { ELITE_FIRE_RATIO, ENEMY_KINDS, GUNNER_FIRE_RATIO, SKY_WORLD_SIZE } from './physics';
import type { Enemy, SkyShooterWorld } from './world';

// 적의 일정 간격 사격 (worklet). 저격기는 조준 단계에서, 돌진기는 돌진할 때 따로 쏜다(enemy-behaviors.ts).
// 기뢰는 쏘지 않고 터질 때 사방으로 뿌린다.
// 중간 보스는 화면에 들어오는 순간 첫 발을 쏜다 (2026-12-16 결정).
// 2026-12-15: 일반 적이 거의 안 쏜다는 의견으로 정찰기도 처음부터 쏘고, 지그재그기는 2갈래, 포대기는 내려오면서도 쏜다.

// 화면의 이 높이 아래에서는 쏘지 않는다 (코앞에서 쏘면 피할 수 없음)
const FIRE_LIMIT_Y = SKY_WORLD_SIZE.height * 0.68;
// 종류별 사격 간격 배율 (작을수록 자주)
const FIRE_RATIO = { scout: 1.3, zigzag: 1, gunner: GUNNER_FIRE_RATIO } as const;
// 지그재그기 2갈래, 포대기 3갈래의 벌어짐(라디안)
const ZIGZAG_SPREAD = 0.16;
const GUNNER_SPREAD = 0.28;
// 중간 보스 부채꼴 5발의 벌어짐, 일렬탄 3발의 속도 배율 (같은 방향으로 빠르기만 달라 한 줄로 날아온다)
const ELITE_SPREAD = 0.5;
const ELITE_LINE_SPEEDS = [1.15, 0.95, 0.75];
// 방패기: 사격 간격 배율, 2갈래 벌어짐
const SHIELD_FIRE_RATIO = 0.9;
const SHIELD_SPREAD = 0.14;

function fireRatio(enemy: Enemy): number | null {
  'worklet';
  switch (enemy.kind) {
    case 'scout':
      return FIRE_RATIO.scout;
    case 'zigzag':
      return FIRE_RATIO.zigzag;
    case 'gunner':
      // 내려오는 동안은 보통 빠르기, 멈춰서는 더 자주
      return enemy.state === 'hold' ? FIRE_RATIO.gunner : 1;
    case 'elite':
      return ELITE_FIRE_RATIO;
    case 'shield':
      // 멈춰서 버틸 때만 쏜다
      return enemy.state === 'hold' ? SHIELD_FIRE_RATIO : null;
    default:
      return null;
  }
}

// 내 비행기 쪽을 가운데로 count발 (1발이면 조준탄)
function fan(world: SkyShooterWorld, x: number, y: number, count: number, width: number, speed: number): void {
  'worklet';
  if (count === 1) {
    fireAt(world.enemyBullets, x, y, world.player.x, world.player.y, speed);
    return;
  }
  const center = angleTo(x, y, world.player.x, world.player.y);
  for (let i = 0; i < count; i++) {
    fireAngle(world.enemyBullets, x, y, center + (i / (count - 1) - 0.5) * width * 2, speed);
  }
}

export function updateEnemyFire(world: SkyShooterWorld, enemy: Enemy, dt: number): void {
  'worklet';
  const ratio = fireRatio(enemy);
  if (ratio === null) return;
  if (enemy.y < 0 || enemy.y > FIRE_LIMIT_Y || enemy.x < 0 || enemy.x > SKY_WORLD_SIZE.width) return;
  enemy.fireTimer -= dt;
  if (enemy.fireTimer > 0) return;

  const { enemyFireInterval, enemyBulletSpeed } = world.config;
  enemy.fireTimer = enemyFireInterval * ratio * (0.8 + Math.random() * 0.4);

  const muzzleY = enemy.y + ENEMY_KINDS[enemy.kind].height / 2;
  switch (enemy.kind) {
    case 'elite':
      // 부채꼴 5발과 조준 일렬탄 3발을 번갈아
      if (enemy.shots % 2 === 0) {
        fan(world, enemy.x, muzzleY, 5, ELITE_SPREAD, enemyBulletSpeed);
      } else {
        for (const speedRatio of ELITE_LINE_SPEEDS) fan(world, enemy.x, muzzleY, 1, 0, enemyBulletSpeed * speedRatio);
      }
      enemy.shots += 1;
      break;
    case 'gunner':
      fan(world, enemy.x, muzzleY, 3, GUNNER_SPREAD, enemyBulletSpeed);
      break;
    case 'shield':
      fan(world, enemy.x, muzzleY, 2, SHIELD_SPREAD, enemyBulletSpeed);
      break;
    case 'zigzag':
      fan(world, enemy.x, muzzleY, 2, ZIGZAG_SPREAD, enemyBulletSpeed);
      break;
    default:
      fan(world, enemy.x, muzzleY, 1, 0, enemyBulletSpeed);
  }
}
