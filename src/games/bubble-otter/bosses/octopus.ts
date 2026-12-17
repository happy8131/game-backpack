import type { Boss } from '../boss';
import { BOSS_SIZES, BUBBLE_WORLD_SIZE, TILE } from '../physics';
import { dropRain, shootInk } from '../spikes';
import type { BubbleEvent, BubbleWorld } from '../world';

// 대왕 문어 (동굴 보스, 10스테이지, worklet): 위쪽에 떠서 좌우로 오가며 출렁인다. 번갈아 공격한다
// - 먹물 쏘기: 해달 쪽으로 곧게 3발(화나면 5발)
// - 먹물 비: 가로로 고르게 6방울(화나면 8방울)을 떨어뜨린다 (사이 틈으로 피한다)
// 아래에서 떠오르는 방울에도 맞는다
const HALF = BOSS_SIZES.octopus.width / 2;
const MIN_X = TILE + HALF;
const MAX_X = BUBBLE_WORLD_SIZE.width - TILE - HALF;

function angry(boss: Boss): boolean {
  'worklet';
  return boss.hp <= boss.maxHp / 2;
}

export function attackOctopus(world: BubbleWorld, boss: Boss, events: BubbleEvent[]): void {
  'worklet';
  const otter = world.otter;
  if (boss.nextAttack === 0) {
    shootInk(world, boss.x, boss.y + 18, otter.x, otter.y - 11, angry(boss) ? 5 : 3);
  } else {
    const count = angry(boss) ? 8 : 6;
    const gap = (BUBBLE_WORLD_SIZE.width - TILE * 2) / count;
    dropRain(world, boss.y + 26, count, (Math.random() - 0.5) * gap * 0.6);
  }
  events.push({ type: 'bossThrow' });
  boss.nextAttack = 1 - boss.nextAttack;
}

export function moveOctopus(boss: Boss, dt: number): boolean {
  'worklet';
  const speed = angry(boss) ? 70 : 45;
  boss.x += boss.dir * speed * dt;
  if (boss.x <= MIN_X || boss.x >= MAX_X) {
    boss.x = Math.min(MAX_X, Math.max(MIN_X, boss.x));
    boss.dir = -boss.dir;
  }
  boss.y = boss.homeY + Math.sin(boss.phase * 0.5) * 14;
  return false;
}
