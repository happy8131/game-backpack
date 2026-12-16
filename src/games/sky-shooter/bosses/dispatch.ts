import { boxesOverlap, circleBoxOverlap, type Box, type Circle } from '../../action/collision';
import type { BossKind } from '../physics';
import type { Boss, Bullet, SkyShooterEvent, SkyShooterWorld } from '../world';
import { cannonAttack, CANNON_SPEC } from './cannon';
import {
  carrierAttack,
  carrierBlocked,
  carrierHitTarget,
  carrierStage,
  CARRIER_FIRST_LAUNCH,
  CARRIER_SPEC,
  createCarrierParts,
  onCarrierStage,
  updateCarrier,
} from './carrier';
import { citadelAttack, citadelStreamArms, CITADEL_SPEC, updateCitadel } from './citadel';
import { fortressAttack, fortressStreamArms, FORTRESS_SPEC } from './fortress';
import { laserAttack, laserHitsPlayer, LASER_SPEC, updateLaserBoss } from './laser';
import { spinnerAttack, spinnerStreamArms, SPINNER_SPEC } from './spinner';
import {
  onSplitterStage,
  splitterAttack,
  splitterHitTarget,
  splitterStage,
  splitterTouches,
  SPLITTER_SPEC,
  updateSplitter,
} from './splitter';
import { twinAttack, TWIN_SPEC } from './twin';
import { BOSS_BODY, BOSS_MISS, type BossSpec } from './types';

// 보스 종류별 동작을 각 보스 파일로 나눠 보낸다 (worklet). 보스마다 동작은 <보스>.ts, 그리기는 <보스>-draw.ts

export const BOSS_SPECS: Record<BossKind, BossSpec> = {
  cannon: CANNON_SPEC,
  spinner: SPINNER_SPEC,
  twin: TWIN_SPEC,
  fortress: FORTRESS_SPEC,
  laser: LASER_SPEC,
  carrier: CARRIER_SPEC,
  splitter: SPLITTER_SPEC,
  citadel: CITADEL_SPEC,
};

// 보스가 나올 때 보스마다 준비할 것: 모함형 포대와 첫 발진 시각. 분열형 조각은 갈라질 때 생긴다
export function setupBoss(boss: Boss): void {
  'worklet';
  if (boss.kind === 'carrier') {
    boss.parts = createCarrierParts(boss);
    boss.launchTimer = CARRIER_FIRST_LAUNCH;
  }
}

// 지금 단계: 보통은 체력을 단계 수로 똑같이 나눈다
export function bossStage(boss: Boss): number {
  'worklet';
  switch (boss.kind) {
    case 'carrier':
      return carrierStage(boss);
    case 'splitter':
      return splitterStage(boss);
    default: {
      const count = BOSS_SPECS[boss.kind].stages;
      const lost = 1 - boss.hp / boss.maxHp;
      return Math.min(count, 1 + Math.floor(lost * count));
    }
  }
}

// 단계가 오른 순간 보스마다 하는 일 (모함형 보호막 걷힘, 분열형 갈라짐)
export function onBossStage(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  if (boss.kind === 'carrier') onCarrierStage(world, boss);
  else if (boss.kind === 'splitter') onSplitterStage(world, boss);
}

// 매 프레임 움직임과 보스만의 동작. true면 이번 프레임은 정해진 공격을 쉰다 (레이저가 켜져 있을 때)
export function updateBossMotion(
  world: SkyShooterWorld,
  boss: Boss,
  swayX: number,
  dt: number,
  events: SkyShooterEvent[]
): boolean {
  'worklet';
  switch (boss.kind) {
    case 'laser':
      return updateLaserBoss(world, boss, swayX, dt, events);
    case 'carrier':
      updateCarrier(world, boss, swayX, dt);
      return false;
    case 'splitter':
      updateSplitter(boss, swayX, dt);
      return false;
    case 'citadel':
      return updateCitadel(world, boss, swayX, dt, events);
    default:
      boss.x = swayX;
      return false;
  }
}

// 정해진 간격마다 하는 공격 한 번
export function bossAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  switch (boss.kind) {
    case 'cannon':
      cannonAttack(world, boss);
      break;
    case 'spinner':
      spinnerAttack(world, boss);
      break;
    case 'twin':
      twinAttack(world, boss);
      break;
    case 'fortress':
      fortressAttack(world, boss);
      break;
    case 'laser':
      laserAttack(world, boss);
      break;
    case 'carrier':
      carrierAttack(world, boss);
      break;
    case 'splitter':
      splitterAttack(world, boss);
      break;
    case 'citadel':
      citadelAttack(world, boss);
      break;
  }
}

// 쉬지 않고 흘리는 나선 갈래 수 (없으면 0)
export function bossStreamArms(boss: Boss): number {
  'worklet';
  if (boss.kind === 'spinner') return spinnerStreamArms(boss);
  if (boss.kind === 'fortress') return fortressStreamArms(boss);
  if (boss.kind === 'citadel') return citadelStreamArms(boss);
  return 0;
}

// 내 총알이 맞은 곳 (부품 번호, BOSS_BLOCKED, BOSS_BODY, BOSS_MISS)
export function bossHitTarget(boss: Boss, bullet: Box, body: Box): number {
  'worklet';
  if (boss.kind === 'carrier') return carrierHitTarget(boss, bullet, body);
  if (boss.kind === 'splitter') return splitterHitTarget(boss, bullet, body);
  return boxesOverlap(bullet, body) ? BOSS_BODY : BOSS_MISS;
}

// 총알이 막혔을 때 (모함형 보호막)
export function onBossBlocked(world: SkyShooterWorld, boss: Boss, bullet: Bullet, events: SkyShooterEvent[]): void {
  'worklet';
  if (boss.kind === 'carrier') carrierBlocked(world, boss, bullet, events);
}

// 내 비행기가 보스 몸체(분열형 조각, 레이저형 광선 포함)에 닿았는지
export function bossTouchesPlayer(boss: Boss, player: Circle, body: Box): boolean {
  'worklet';
  if (boss.kind === 'splitter') return splitterTouches(boss, player, body);
  if (circleBoxOverlap(player, body)) return true;
  return (boss.kind === 'laser' || boss.kind === 'citadel') && laserHitsPlayer(boss, player);
}
