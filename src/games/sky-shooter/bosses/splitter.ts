import { boxesOverlap, circleBoxOverlap, type Box, type Circle } from '../../action/collision';
import { spawnBurst } from '../../action/particles';
import { fireAt } from '../bullets';
import { BOSS_STOP_Y, SKY_WORLD_SIZE } from '../physics';
import type { Boss, BossPart, SkyShooterWorld } from '../world';
import { muzzleY, ring, ringAt, spread, startBurst } from './patterns';
import { BOSS_BODY, BOSS_MISS, makePart, partBox, partsLeft, type BossSpec } from './types';

// 분열형 보스 (11스테이지) (worklet).
// - 1단계: 두 덩어리가 붙은 세포. 원형 12발과 양쪽 덩어리의 조준탄을 번갈아. 체력이 줄수록 가운데 금이 벌어진다
// - 2단계(체력 절반): 둘로 갈라져 양쪽으로 날아간다. 두 조각(부품)이 따로 움직이며 번갈아 쏜다
//   (왼쪽 청록 조각은 조준 3갈래, 오른쪽 주황 조각은 원형 8발). 조각을 맞혀도 보스 체력이 준다
// - 3단계(조각 하나가 부서짐): 남은 조각이 크게 움직이며 부채꼴·원형·연사를 돌아가며 더 빨리 쏜다

export const SPLITTER_SPEC: BossSpec = { sway: { amplitude: 90, speed: 0.7 }, stages: 3 };

// 조각 크기와 부쉈을 때 보너스
export const SPLITTER_HALF_SIZE = { width: 64, height: 60 };
export const SPLITTER_HALF_BONUS = 500;
export const SPLITTER_HALF_COUNT = 2;
// 붙어 있을 때 양쪽 덩어리의 중심 (보스 가운데 기준)
export const SPLITTER_LOBE_OFFSET = 24;
// 갈라진 조각: 자리(가운데에서 좌우로), 좌우 흔들림, 위아래 출렁임, 움직이는 빠르기
const HOME_OFFSET = 88;
const HALF_SWAY = 40;
const HALF_SWAY_SPEED = 1.1;
const HALF_BOB = 22;
const HALF_BOB_SPEED = 1.6;
const HALF_MOVE_SPEED = 260;
// 혼자 남은 조각은 더 넓게 움직인다
const LONE_SWAY = 90;
const LONE_BOB = 30;
const SPLIT_COLORS = ['#2bb5a0', '#f08a24', '#ffffff'] as const;

export function splitterIsSplit(boss: Boss): boolean {
  'worklet';
  return boss.parts.length > 0;
}

// 붙어 있으면 체력 절반까지 1단계, 갈라지면 2단계, 조각 하나가 남으면 3단계
export function splitterStage(boss: Boss): number {
  'worklet';
  if (!splitterIsSplit(boss)) return boss.hp <= boss.maxHp / 2 ? 2 : 1;
  return partsLeft(boss.parts) >= 2 ? 2 : 3;
}

function aliveParts(boss: Boss): BossPart[] {
  'worklet';
  return boss.parts.filter((part) => part.hp > 0);
}

// 단계가 올랐다: 2단계면 남은 체력을 반씩 나눈 두 조각으로 갈라진다
export function onSplitterStage(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  if (boss.stage !== 2 || splitterIsSplit(boss)) return;
  const first = Math.ceil(boss.hp / 2);
  const hps = [first, boss.hp - first];
  for (let i = 0; i < SPLITTER_HALF_COUNT; i++) {
    const side = i === 0 ? -1 : 1;
    boss.parts.push(makePart(boss.x + side * SPLITTER_LOBE_OFFSET, boss.y, hps[i], SPLITTER_HALF_SIZE, SPLITTER_HALF_BONUS, true));
  }
  spawnBurst(world.particles, {
    x: boss.x, y: boss.y, count: 24, colors: SPLIT_COLORS, speed: 220, upward: false, size: 6, life: 0.6, gravity: false,
  });
}

function moveAxis(from: number, to: number, step: number): number {
  'worklet';
  return from + Math.max(-step, Math.min(step, to - from));
}

// 매 프레임: 붙어 있으면 보통 보스처럼 좌우로, 갈라졌으면 조각마다 따로 움직이고 보스 위치는 살아 있는 조각의 가운데
export function updateSplitter(boss: Boss, swayX: number, dt: number): void {
  'worklet';
  if (!splitterIsSplit(boss)) {
    boss.x = swayX;
    return;
  }
  const center = SKY_WORLD_SIZE.width / 2;
  const lone = partsLeft(boss.parts) === 1;
  const step = HALF_MOVE_SPEED * dt;
  let sumX = 0;
  let sumY = 0;
  let count = 0;
  for (let i = 0; i < boss.parts.length; i++) {
    const part = boss.parts[i];
    if (part.hp <= 0) continue;
    const side = i === 0 ? -1 : 1;
    const targetX = lone
      ? center + Math.sin(boss.age * 0.9) * LONE_SWAY
      : center + side * HOME_OFFSET + Math.sin(boss.age * HALF_SWAY_SPEED + i * Math.PI) * HALF_SWAY;
    const targetY = lone
      ? BOSS_STOP_Y + 10 + Math.sin(boss.age * 2.1) * LONE_BOB
      : BOSS_STOP_Y + Math.sin(boss.age * HALF_BOB_SPEED + i * 1.7) * HALF_BOB;
    part.x = moveAxis(part.x, targetX, step);
    part.y = moveAxis(part.y, targetY, step);
    sumX += part.x;
    sumY += part.y;
    count += 1;
  }
  if (count > 0) {
    boss.x = sumX / count;
    boss.y = sumY / count;
  }
}

export function splitterAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;
  const { x: px, y: py } = world.player;
  if (boss.stage === 1) {
    if (boss.shotCount % 2 === 0) {
      ring(world, boss, 12, boss.shotCount * 0.25, speed * 0.85);
    } else {
      for (const side of [-1, 1]) fireAt(world.enemyBullets, boss.x + side * SPLITTER_LOBE_OFFSET, muzzleY(boss), px, py, speed);
    }
    return;
  }
  const alive = aliveParts(boss);
  if (alive.length === 0) return;
  if (alive.length >= 2) {
    // 두 조각이 번갈아: 청록은 조준 3갈래, 주황은 원형 8발
    const index = boss.shotCount % 2;
    const part = boss.parts[index];
    if (index === 0) spread(world, part.x, part.y + part.height / 2, 3, 0.5, speed);
    else ringAt(world, part.x, part.y, 8, boss.shotCount * 0.3, speed * 0.85);
    return;
  }
  // 혼자 남은 조각: 부채꼴 → 원형 → 조준 연사를 돌아가며
  const part = alive[0];
  const turn = boss.shotCount % 3;
  if (turn === 0) spread(world, part.x, part.y + part.height / 2, 5, 0.9, speed);
  else if (turn === 1) ringAt(world, part.x, part.y, 10, boss.shotCount * 0.3, speed * 0.85);
  else startBurst(boss, 3);
}

// 내 총알이 맞은 곳: 붙어 있으면 몸체, 갈라졌으면 살아 있는 조각
export function splitterHitTarget(boss: Boss, bullet: Box, body: Box): number {
  'worklet';
  if (!splitterIsSplit(boss)) return boxesOverlap(bullet, body) ? BOSS_BODY : BOSS_MISS;
  for (let i = 0; i < boss.parts.length; i++) {
    if (boss.parts[i].hp > 0 && boxesOverlap(bullet, partBox(boss.parts[i]))) return i;
  }
  return BOSS_MISS;
}

// 내 비행기가 몸체(갈라졌으면 조각)에 부딪혔는지
export function splitterTouches(boss: Boss, player: Circle, body: Box): boolean {
  'worklet';
  if (!splitterIsSplit(boss)) return circleBoxOverlap(player, body);
  for (const part of boss.parts) {
    if (part.hp > 0 && circleBoxOverlap(player, partBox(part, 6))) return true;
  }
  return false;
}
