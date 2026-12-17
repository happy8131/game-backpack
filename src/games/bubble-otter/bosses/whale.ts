import type { Boss } from '../boss';
import { BOSS_SIZES, BUBBLE_WORLD_SIZE, TILE } from '../physics';
import { dropRain, throwSpikes } from '../spikes';
import type { BubbleEvent, BubbleWorld } from '../world';

// 폭풍 고래 (최종 보스, 20스테이지, worklet): 위쪽을 천천히 오가며 세 공격을 돌아가며 쓴다
// - 물줄기 비: 가로로 고르게 7방울(화나면 9방울)
// - 내리꽂기: 해달이 있던 자리 바닥 가까이까지 내리꽂고(mode 1) 다시 올라간다(mode 2)
// - 성게 가시: 해달 쪽으로 5개(화나면 7개)
// 아래에서 떠오르는 방울에도 맞는다. 화가 나면 갈매기와 꽃게를 번갈아 부른다
const { width: WIDTH, height: HEIGHT } = BOSS_SIZES.whale;
const HALF = WIDTH / 2;
const MIN_X = TILE + HALF;
const MAX_X = BUBBLE_WORLD_SIZE.width - TILE - HALF;
const DIVE_BOTTOM = BUBBLE_WORLD_SIZE.height - TILE - HEIGHT / 2 - 4;

function angry(boss: Boss): boolean {
  'worklet';
  return boss.hp <= boss.maxHp / 2;
}

export function attackWhale(world: BubbleWorld, boss: Boss, events: BubbleEvent[]): void {
  'worklet';
  const otter = world.otter;
  if (boss.nextAttack === 0) {
    const count = angry(boss) ? 9 : 7;
    const gap = (BUBBLE_WORLD_SIZE.width - TILE * 2) / count;
    dropRain(world, boss.y + HEIGHT / 2, count, (Math.random() - 0.5) * gap * 0.6);
    events.push({ type: 'bossThrow' });
  } else if (boss.nextAttack === 1) {
    boss.mode = 1;
    boss.targetX = Math.min(MAX_X, Math.max(MIN_X, otter.x));
    boss.targetY = DIVE_BOTTOM;
    events.push({ type: 'bossLeap' });
  } else {
    throwSpikes(world, boss.x, boss.y + 10, otter.x, angry(boss) ? 7 : 5);
    events.push({ type: 'bossThrow' });
  }
  boss.nextAttack = (boss.nextAttack + 1) % 3;
}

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

export function moveWhale(world: BubbleWorld, boss: Boss, dt: number, events: BubbleEvent[]): boolean {
  'worklet';
  const fast = angry(boss) ? 1.3 : 1;
  if (boss.mode === 1) {
    if (approach(boss, boss.targetX, boss.targetY, 260 * fast, dt)) {
      boss.mode = 2;
      events.push({ type: 'bossLand' });
    }
    return true;
  }
  if (boss.mode === 2) {
    if (approach(boss, boss.x, boss.homeY, 110 * fast, dt)) boss.mode = 0;
    return true;
  }
  boss.x += boss.dir * 32 * fast * dt;
  if (boss.x <= MIN_X || boss.x >= MAX_X) {
    boss.x = Math.min(MAX_X, Math.max(MIN_X, boss.x));
    boss.dir = -boss.dir;
  }
  boss.y = boss.homeY + Math.sin(boss.phase * 0.4) * 10;
  return false;
}
