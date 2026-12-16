import { circleBoxOverlap, type Box, type Circle } from '../../action/collision';
import { BOSS_SIZES, SKY_WORLD_SIZE } from '../physics';
import type { Boss, SkyShooterEvent, SkyShooterWorld } from '../world';
import { muzzleY, spread, startBurst } from './patterns';
import type { BossSpec } from './types';

// 레이저형 보스 (9스테이지) (worklet). 레이저는 최종 요새 강화판(citadel.ts) 4단계도 함께 쓴다.
// 한 번의 레이저: 조준(보스가 내 비행기 쪽으로 미끄러짐) → 경고(가는 선이 깜빡이고 보스가 멈춤) → 발사(굵은 광선).
// 1단계는 가운데 1줄, 2단계는 양쪽 2줄이며 한쪽 줄이 내 비행기를 겨눈다 (반대쪽으로 피하면 다른 줄에 막힘).
// 레이저가 켜져 있는 동안은 다른 공격을 쉰다. 레이저 사이에는 1단계 부채꼴, 2단계 조준 연사와 넓은 부채꼴.

export const LASER_SPEC: BossSpec = { sway: { amplitude: 100, speed: 0.7 }, stages: 2 };

export const LASER_TRACK_SECONDS = 0.55;
export const LASER_WARN_SECONDS = 0.9;
export const LASER_FIRE_SECONDS = 0.7;
const LASER_TOTAL_SECONDS = LASER_WARN_SECONDS + LASER_FIRE_SECONDS;
// 광선 반폭, 광선이 다 굵어지기까지 걸리는 시간
export const LASER_HALF_WIDTH = 14;
export const LASER_GROW_SECONDS = 0.08;
// 2단계 두 줄의 간격(보스 가운데에서 한쪽까지)
export const TWIN_LASER_OFFSET = 62;
// 조준할 때와 평소 보스가 좌우로 미끄러지는 빠르기
const TRACK_SPEED = 230;
const SWAY_FOLLOW_SPEED = 140;
// 보스가 화면 가장자리에 너무 붙지 않게
const EDGE_MARGIN = 70;

// 레이저를 시작한다. 2단계는 쏠 때마다 겨누는 쪽 줄을 바꾼다
export function startLaser(boss: Boss): void {
  'worklet';
  boss.laserTimer = LASER_TOTAL_SECONDS;
  boss.laserSide = boss.laserSide === 1 ? -1 : 1;
}

export function laserElapsed(boss: Boss): number {
  'worklet';
  return boss.laserTimer > 0 ? LASER_TOTAL_SECONDS - boss.laserTimer : -1;
}

// 지금 레이저 광선이 나가는 x 좌표들 (보스 가운데 기준). 레이저형 1단계는 1줄, 2단계와 최종 요새 강화판은 양쪽 2줄
export function laserOffsets(boss: Boss): number[] {
  'worklet';
  if (boss.kind === 'laser' && boss.stage === 1) return [0];
  return [-TWIN_LASER_OFFSET, TWIN_LASER_OFFSET];
}

export function laserTopY(boss: Boss): number {
  'worklet';
  return boss.y + BOSS_SIZES[boss.kind].height / 2 - 4;
}

// 큰 보스(최종 요새)는 날개가 화면 밖으로 나가지 않게 더 안쪽에서 멈춘다
function clampX(boss: Boss, x: number): number {
  'worklet';
  const margin = Math.max(EDGE_MARGIN, BOSS_SIZES[boss.kind].width / 2 - 8);
  return Math.min(SKY_WORLD_SIZE.width - margin, Math.max(margin, x));
}

function moveToward(boss: Boss, target: number, speed: number, dt: number): void {
  'worklet';
  const step = speed * dt;
  const diff = clampX(boss, target) - boss.x;
  boss.x += Math.max(-step, Math.min(step, diff));
}

// 매 프레임 레이저형 보스의 좌우 이동과 레이저 진행. 레이저가 켜져 있으면 true
export function updateLaserBoss(
  world: SkyShooterWorld,
  boss: Boss,
  swayX: number,
  dt: number,
  events: SkyShooterEvent[]
): boolean {
  'worklet';
  const before = laserElapsed(boss);
  if (before < 0) {
    moveToward(boss, swayX, SWAY_FOLLOW_SPEED, dt);
    return false;
  }

  if (before === 0) events.push({ type: 'laserCharge' });
  // 조준: 한 줄은 내 비행기 바로 위로 오도록 미끄러진다
  if (before < LASER_TRACK_SECONDS) {
    const aim = laserOffsets(boss).length === 2 ? world.player.x - boss.laserSide * TWIN_LASER_OFFSET : world.player.x;
    moveToward(boss, aim, TRACK_SPEED, dt);
  }

  boss.laserTimer = Math.max(0, boss.laserTimer - dt);
  const after = laserElapsed(boss);
  if (before < LASER_WARN_SECONDS && (after >= LASER_WARN_SECONDS || after < 0)) {
    events.push({ type: 'laserFire' });
  }
  return boss.laserTimer > 0;
}

// 광선이 나가는 중이면 내 비행기와 겹치는지
export function laserHitsPlayer(boss: Boss, player: Circle): boolean {
  'worklet';
  if (laserElapsed(boss) < LASER_WARN_SECONDS) return false;
  const top = laserTopY(boss);
  for (const offset of laserOffsets(boss)) {
    const beam: Box = {
      x: boss.x + offset - LASER_HALF_WIDTH,
      y: top,
      width: LASER_HALF_WIDTH * 2,
      height: SKY_WORLD_SIZE.height - top,
    };
    if (circleBoxOverlap(player, beam)) return true;
  }
  return false;
}

// 정해진 간격마다 하는 공격: 세 번에 한 번 레이저, 그 사이에는 총알
export function laserAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;
  const y = muzzleY(boss);
  if (boss.shotCount % 3 === 0) startLaser(boss);
  else if (boss.stage === 1) spread(world, boss.x, y, 5, 0.8, speed);
  else if (boss.shotCount % 2 === 0) startBurst(boss, 4);
  else spread(world, boss.x, y, 7, 1.2, speed);
}
