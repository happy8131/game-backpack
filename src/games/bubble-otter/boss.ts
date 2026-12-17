import { releaseEnemy, type EnemyKind } from './enemies';
import { attackHermit, moveHermit } from './bosses/hermit';
import { attackManta, moveManta } from './bosses/manta';
import { attackOctopus, moveOctopus } from './bosses/octopus';
import { attackWhale, moveWhale } from './bosses/whale';
import {
  BOSS_ANGRY_ATTACK_SECONDS,
  BOSS_ATTACK_SECONDS,
  BOSS_MINION_SECONDS,
  BOSS_SIZES,
  BOSS_WINDUP_SECONDS,
  BUBBLE_WORLD_SIZE,
  TILE,
} from './physics';
import type { BubbleEvent, BubbleWorld } from './world';

// 보스 공통 (worklet): 구간마다 보스 하나 (해변 대왕 소라게, 동굴 대왕 문어, 산호초 대왕 가오리, 폭풍 바다 폭풍 고래).
// 종류별 움직임·공격은 bosses/ 폴더에 따로 있다. 여기서는 공통 흐름만 다룬다:
// 공격 간격이 되면 0.5초 멈춰 떨며 예고 → 공격. 체력이 절반 아래면 화가 나서 빨라지고 부하를 부른다.
// 방울에 갇히지 않고, 방울에 맞을 때마다 체력이 1씩 준다 (boss-combat.ts)
export type BossKind = keyof typeof BOSS_SIZES;

export type Boss = {
  kind: BossKind;
  // 소라게는 발 가운데, 나머지는 몸 가운데
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  hp: number;
  maxHp: number;
  grounded: boolean;
  attackTimer: number;
  // 공격 예고 중 남은 시간 (0이면 예고 아님)
  windup: number;
  // 다음 공격 차례 (종류마다 번갈아 쓰는 공격 번호)
  nextAttack: number;
  minionTimer: number;
  // 부하를 몇 번 불렀는지 (번갈아 부를 때)
  minionCount: number;
  flash: number;
  // 걷기·출렁임 무늬
  phase: number;
  // 종류별 움직임 상태 (0 평소, 그 밖은 돌진·내리꽂기 중), 떠 있는 높이, 목표 자리
  mode: number;
  homeY: number;
  targetX: number;
  targetY: number;
};

export type BossConfig = { kind: BossKind; hp: number };

const FLOOR_Y = BUBBLE_WORLD_SIZE.height - TILE;
const HOME_Y: Record<BossKind, number> = { hermit: FLOOR_Y, octopus: 150, manta: 110, whale: 100 };

export function createBoss(config: BossConfig): Boss {
  const floating = config.kind !== 'hermit';
  return {
    kind: config.kind,
    x: floating ? BUBBLE_WORLD_SIZE.width / 2 : BUBBLE_WORLD_SIZE.width - TILE * 4,
    y: HOME_Y[config.kind],
    vx: 0,
    vy: 0,
    dir: -1,
    hp: config.hp,
    maxHp: config.hp,
    grounded: !floating,
    // 등장하자마자 곧 첫 공격을 예고한다
    attackTimer: 0.3,
    windup: 0,
    nextAttack: 0,
    minionTimer: BOSS_MINION_SECONDS,
    minionCount: 0,
    flash: 0,
    phase: 0,
    mode: 0,
    homeY: HOME_Y[config.kind],
    targetX: 0,
    targetY: 0,
  };
}

export function isBossAngry(boss: Boss): boolean {
  'worklet';
  return boss.hp <= boss.maxHp / 2;
}

// 떠 있는 방울(아래에서 떠오르는 방울)에도 맞는지: 바닥을 걷는 소라게만 날아가는 방울에만 맞는다
export function bossHitByFloating(boss: Boss): boolean {
  'worklet';
  return boss.kind !== 'hermit';
}

// 보스 몸 상자 (부딪힘·방울 맞음 판정): 가장자리는 조금 봐준다
export function bossBox(boss: Boss): { x: number; y: number; width: number; height: number } {
  'worklet';
  const size = BOSS_SIZES[boss.kind];
  if (boss.kind === 'hermit') {
    return { x: boss.x - size.width / 2 + 4, y: boss.y - size.height + 6, width: size.width - 8, height: size.height - 6 };
  }
  return { x: boss.x - size.width / 2 + 4, y: boss.y - size.height / 2 + 4, width: size.width - 8, height: size.height - 8 };
}

// 종류별 부하: 소라게 → 꽃게, 문어 → 해파리, 가오리 → 돌진 물고기, 고래 → 갈매기와 꽃게 번갈아
function minionKind(boss: Boss): EnemyKind {
  'worklet';
  if (boss.kind === 'octopus') return 'jelly';
  if (boss.kind === 'manta') return 'dart';
  if (boss.kind === 'whale') return boss.minionCount % 2 === 0 ? 'gull' : 'crab';
  return 'crab';
}

// 화가 난 뒤 가끔 천장 근처 반대쪽에서 부하 하나를 내려보낸다 (부하는 화나지 않은 상태)
function callMinion(world: BubbleWorld, boss: Boss): void {
  'worklet';
  const kind = minionKind(boss);
  const x = boss.x < BUBBLE_WORLD_SIZE.width / 2 ? BUBBLE_WORLD_SIZE.width - TILE * 3 : TILE * 3;
  const minion = releaseEnemy(world.map, kind, x, TILE * 3);
  minion.angry = false;
  if (kind === 'gull') minion.homeY = TILE * 3;
  world.enemies.push(minion);
  boss.minionCount += 1;
}

// 종류별 움직임. 돌진·내리꽂기·점프처럼 공격 중이면 true (그동안은 다음 공격을 세지 않음)
function moveBoss(world: BubbleWorld, boss: Boss, dt: number, events: BubbleEvent[]): boolean {
  'worklet';
  if (boss.kind === 'octopus') return moveOctopus(boss, dt);
  if (boss.kind === 'manta') return moveManta(world, boss, dt, events);
  if (boss.kind === 'whale') return moveWhale(world, boss, dt, events);
  return moveHermit(world, boss, dt, events);
}

function attackBoss(world: BubbleWorld, boss: Boss, events: BubbleEvent[]): void {
  'worklet';
  if (boss.kind === 'octopus') attackOctopus(world, boss, events);
  else if (boss.kind === 'manta') attackManta(world, boss, events);
  else if (boss.kind === 'whale') attackWhale(world, boss, events);
  else attackHermit(world, boss, events);
}

export function updateBoss(world: BubbleWorld, dt: number, events: BubbleEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (boss === null || boss.hp <= 0) return;
  const angry = isBossAngry(boss);
  boss.flash = Math.max(0, boss.flash - dt);
  boss.phase += dt * (angry ? 10 : 6);

  // 예고 중에는 제자리에서 떨다가 끝나면 공격한다
  if (boss.windup > 0) {
    boss.windup -= dt;
    if (boss.windup <= 0) {
      boss.windup = 0;
      attackBoss(world, boss, events);
      boss.attackTimer = angry ? BOSS_ANGRY_ATTACK_SECONDS : BOSS_ATTACK_SECONDS;
    }
    return;
  }

  const busy = moveBoss(world, boss, dt, events);
  if (busy) return;
  boss.attackTimer -= dt;
  if (boss.attackTimer <= 0) boss.windup = BOSS_WINDUP_SECONDS;
  if (angry) {
    boss.minionTimer -= dt;
    if (boss.minionTimer <= 0) {
      callMinion(world, boss);
      boss.minionTimer = BOSS_MINION_SECONDS;
    }
  }
}
