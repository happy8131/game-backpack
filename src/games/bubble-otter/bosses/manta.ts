import type { Boss } from '../boss';
import { BOSS_SIZES, BUBBLE_WORLD_SIZE, TILE } from '../physics';
import { throwSpikes } from '../spikes';
import type { BubbleEvent, BubbleWorld } from '../world';

// 대왕 가오리 (산호초 보스, 15스테이지, worklet): 위쪽에서 좌우로 미끄러지며 번갈아 공격한다
// - 휩쓸기: 가까운 벽 쪽 해달 높이로 내려가(mode 1) 반대쪽 벽까지 가로로 휩쓴 뒤(mode 2) 다시 올라간다(mode 3).
//   내려가는 동안이 예고라서, 다른 층으로 옮겨 피한다
// - 꼬리 가시: 해달 쪽으로 성게 가시 3개(화나면 5개)
// 아래에서 떠오르는 방울에도 맞는다
const HALF = BOSS_SIZES.manta.width / 2;
const MIN_X = TILE + HALF;
const MAX_X = BUBBLE_WORLD_SIZE.width - TILE - HALF;
const LOWEST = BUBBLE_WORLD_SIZE.height - TILE - 22;

function angry(boss: Boss): boolean {
  'worklet';
  return boss.hp <= boss.maxHp / 2;
}

export function attackManta(world: BubbleWorld, boss: Boss, events: BubbleEvent[]): void {
  'worklet';
  const otter = world.otter;
  if (boss.nextAttack === 0) {
    boss.mode = 1;
    boss.targetX = boss.x < BUBBLE_WORLD_SIZE.width / 2 ? MIN_X : MAX_X;
    boss.targetY = Math.min(LOWEST, Math.max(boss.homeY + 40, otter.y - 11));
    events.push({ type: 'bossLeap' });
  } else {
    throwSpikes(world, boss.x, boss.y + 10, otter.x, angry(boss) ? 5 : 3);
    events.push({ type: 'bossThrow' });
  }
  boss.nextAttack = 1 - boss.nextAttack;
}

// 목표 자리로 speed만큼 다가간다. 닿았으면 true
function approach(boss: Boss, x: number, y: number, speed: number, dt: number): boolean {
  'worklet';
  const dx = x - boss.x;
  const dy = y - boss.y;
  const distance = Math.hypot(dx, dy);
  const stepLength = speed * dt;
  if (distance <= stepLength) {
    boss.x = x;
    boss.y = y;
    return true;
  }
  boss.x += (dx / distance) * stepLength;
  boss.y += (dy / distance) * stepLength;
  return false;
}

export function moveManta(world: BubbleWorld, boss: Boss, dt: number, events: BubbleEvent[]): boolean {
  'worklet';
  const fast = angry(boss) ? 1.3 : 1;
  if (boss.mode === 1) {
    if (approach(boss, boss.targetX, boss.targetY, 200 * fast, dt)) {
      boss.mode = 2;
      boss.dir = boss.x < BUBBLE_WORLD_SIZE.width / 2 ? 1 : -1;
      boss.targetX = boss.dir > 0 ? MAX_X : MIN_X;
      events.push({ type: 'bossLand' });
    }
    return true;
  }
  if (boss.mode === 2) {
    if (approach(boss, boss.targetX, boss.targetY, 230 * fast, dt)) boss.mode = 3;
    return true;
  }
  if (boss.mode === 3) {
    if (approach(boss, boss.x, boss.homeY, 120 * fast, dt)) boss.mode = 0;
    return true;
  }
  boss.x += boss.dir * 55 * fast * dt;
  if (boss.x <= MIN_X || boss.x >= MAX_X) {
    boss.x = Math.min(MAX_X, Math.max(MIN_X, boss.x));
    boss.dir = -boss.dir;
  }
  boss.y = boss.homeY + Math.sin(boss.phase * 0.6) * 8;
  return false;
}
