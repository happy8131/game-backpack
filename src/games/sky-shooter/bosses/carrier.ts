import { boxesOverlap, type Box } from '../../action/collision';
import { spawnBurst } from '../../action/particles';
import { spawnRing } from '../../action/rings';
import { fireAt } from '../bullets';
import { launchEnemy } from '../enemies';
import type { Bullet, Boss, BossPart, SkyShooterEvent, SkyShooterWorld } from '../world';
import { muzzleY, ring, spread } from './patterns';
import { BOSS_BLOCKED, BOSS_BODY, BOSS_MISS, makePart, partBox, partsLeft, type BossSpec } from './types';

// 모함형 보스 (10스테이지) (worklet).
// - 양쪽 포대(부품)가 남아 있는 동안 몸체는 보호막에 싸여 총알이 막힌다. 포대 둘을 모두 부숴야 몸체에 공격이 들어간다
// - 아래 격납고에서 부하를 직접 내보낸다: 포대가 있을 때는 정찰기 2대, 몸체가 드러나면 돌진기 2대
// - 공격: 1단계 남은 포대가 번갈아 조준탄, 세 번에 한 번 몸체가 아래로 3갈래 → 2단계 원형 12발과 넓은 부채꼴을 번갈아

export const CARRIER_SPEC: BossSpec = { sway: { amplitude: 60, speed: 0.45 }, stages: 2 };

export const CARRIER_TURRET_COUNT = 2;
// 2026-12-18: 보스를 더 단단하게 30 → 40
export const CARRIER_TURRET_HP = 40;
// 포대 하나를 부쉈을 때 보너스 점수
export const CARRIER_TURRET_BONUS = 300;
// 포대 위치(보스 가운데 기준)와 크기
const TURRET_OFFSET_X = 64;
const TURRET_OFFSET_Y = 6;
export const CARRIER_TURRET_SIZE = 36;
// 부하를 내보내는 간격(초): 포대가 있을 때 / 몸체가 드러난 뒤. 첫 발진은 자리를 잡고 조금 뒤
const LAUNCH_INTERVAL = [5.5, 4.5];
export const CARRIER_FIRST_LAUNCH = 1.5;
// 격납고 문 위치(보스 가운데 기준)와 부하가 벌어져 나가는 각도
export const CARRIER_HANGAR_Y = 34;
const LAUNCH_SPREAD_X = 22;
const LAUNCH_HEADING = 0.35;
// 돌진기가 멈춰 조준을 시작하는 높이
const DIVER_HOLD_Y = 250;
// 보호막: 막을 때 번쩍이는 시간, 이만큼 막히면 안내를 다시 띄운다 (계속 쏘면 약 6초에 한 번)
const SHIELD_FLASH_SECONDS = 0.12;
const BLOCKED_HINT_HITS = 80;
export const CARRIER_SHIELD_COLOR = '#7fd4ff';
const BLOCKED_COLORS = ['#cfeeff', '#7fd4ff'] as const;

// 포대 둘 (왼쪽, 오른쪽). 위치는 매 프레임 보스를 따라간다
export function createCarrierParts(boss: Boss): BossPart[] {
  'worklet';
  const size = { width: CARRIER_TURRET_SIZE, height: CARRIER_TURRET_SIZE };
  const parts: BossPart[] = [];
  for (let i = 0; i < CARRIER_TURRET_COUNT; i++) {
    parts.push(makePart(boss.x, boss.y, CARRIER_TURRET_HP, size, CARRIER_TURRET_BONUS, false));
  }
  return parts;
}

// 포대가 남아 있으면 1단계, 다 부서지면 2단계
export function carrierStage(boss: Boss): number {
  'worklet';
  return partsLeft(boss.parts) > 0 ? 1 : 2;
}

function placeTurrets(boss: Boss): void {
  'worklet';
  for (let i = 0; i < boss.parts.length; i++) {
    boss.parts[i].x = boss.x + (i === 0 ? -1 : 1) * TURRET_OFFSET_X;
    boss.parts[i].y = boss.y + TURRET_OFFSET_Y;
  }
}

// 때가 되면 격납고에서 부하 2대를 양옆으로 벌려 내보낸다
function updateLaunch(world: SkyShooterWorld, boss: Boss, dt: number): void {
  'worklet';
  boss.launchTimer -= dt;
  if (boss.launchTimer > 0) return;
  const exposed = carrierStage(boss) === 2;
  boss.launchTimer = LAUNCH_INTERVAL[exposed ? 1 : 0];
  boss.hangarOpen = 0.5;
  const y = boss.y + CARRIER_HANGAR_Y;
  for (const side of [-1, 1]) {
    launchEnemy(world, {
      kind: exposed ? 'diver' : 'scout',
      x: boss.x + side * LAUNCH_SPREAD_X,
      y,
      heading: side * LAUNCH_HEADING,
      holdY: DIVER_HOLD_Y,
    });
  }
}

// 매 프레임: 좌우 이동, 포대 따라가기, 부하 발진, 보호막 번쩍임
export function updateCarrier(world: SkyShooterWorld, boss: Boss, swayX: number, dt: number): void {
  'worklet';
  boss.x = swayX;
  placeTurrets(boss);
  boss.hangarOpen = Math.max(0, boss.hangarOpen - dt);
  boss.shieldFlash = Math.max(0, boss.shieldFlash - dt);
  updateLaunch(world, boss, dt);
}

// 살아 있는 포대가 번갈아 내 비행기를 조준 (하나만 남으면 그 포대가 매번)
function turretShot(world: SkyShooterWorld, boss: Boss, speed: number): void {
  'worklet';
  const count = boss.parts.length;
  for (let step = 0; step < count; step++) {
    const part = boss.parts[(boss.shotCount + step) % count];
    if (part.hp <= 0) continue;
    fireAt(world.enemyBullets, part.x, part.y, world.player.x, world.player.y, speed);
    return;
  }
}

export function carrierAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;
  const y = muzzleY(boss);
  if (boss.stage === 1) {
    turretShot(world, boss, speed);
    if (boss.shotCount % 3 === 2) spread(world, boss.x, y, 3, 0.6, speed * 0.85);
  } else if (boss.shotCount % 2 === 0) {
    ring(world, boss, 12, boss.shotCount * 0.3, speed * 0.85);
  } else {
    spread(world, boss.x, y, 7, 1.3, speed);
  }
}

// 내 총알이 맞은 곳: 살아 있는 포대, 포대가 남았을 때 몸체(보호막이 막음), 드러난 몸체
export function carrierHitTarget(boss: Boss, bullet: Box, body: Box): number {
  'worklet';
  for (let i = 0; i < boss.parts.length; i++) {
    if (boss.parts[i].hp > 0 && boxesOverlap(bullet, partBox(boss.parts[i]))) return i;
  }
  if (!boxesOverlap(bullet, body)) return BOSS_MISS;
  return carrierStage(boss) === 1 ? BOSS_BLOCKED : BOSS_BODY;
}

// 보호막이 총알을 막았다: 번쩍이고 맞은 자리에 작은 물결. 계속 보호막만 쏘면 안내를 다시 띄운다
export function carrierBlocked(world: SkyShooterWorld, boss: Boss, bullet: Bullet, events: SkyShooterEvent[]): void {
  'worklet';
  boss.shieldFlash = SHIELD_FLASH_SECONDS;
  spawnRing(world.rings, bullet.x, bullet.y, 16, CARRIER_SHIELD_COLOR, 0.22, 2);
  spawnBurst(world.particles, {
    x: bullet.x, y: bullet.y, count: 3, colors: BLOCKED_COLORS, speed: 120, upward: true, size: 2.5, life: 0.18, gravity: false,
  });
  boss.blockedHits += 1;
  if (boss.blockedHits >= BLOCKED_HINT_HITS) {
    boss.blockedHits = 0;
    events.push({ type: 'carrierHint' });
  }
}

// 단계가 올랐다(포대 둘 다 파괴): 보호막이 걷히는 큰 물결
export function onCarrierStage(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  spawnRing(world.rings, boss.x, boss.y, 130, CARRIER_SHIELD_COLOR, 0.5, 5);
}
