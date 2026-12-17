import { spawnBurst } from '../../action/particles';
import type { Boss } from '../boss';
import {
  BOSS_ANGRY_SPEED,
  BOSS_GRAVITY,
  BOSS_LEAP_SPEED,
  BOSS_SIZES,
  BOSS_SPEED,
  BUBBLE_WORLD_SIZE,
  TILE,
} from '../physics';
import { throwSpikes } from '../spikes';
import type { BubbleEvent, BubbleWorld } from '../world';

// 대왕 소라게 (해변 보스, 5스테이지, worklet): 바닥을 걸으며 번갈아 공격한다
// - 성게 가시 던지기: 해달 쪽으로 3개(화나면 5개)를 포물선으로
// - 덮치기: 해달이 바닥에 있을 때만, 해달 쪽으로 크게 뛰어 덮친다
const { width: WIDTH, height: HEIGHT } = BOSS_SIZES.hermit;
const HALF = WIDTH / 2;
const MIN_X = TILE + HALF;
const MAX_X = BUBBLE_WORLD_SIZE.width - TILE - HALF;
const FLOOR_Y = BUBBLE_WORLD_SIZE.height - TILE;
const DUST_COLORS = ['#f6dca3', '#e3b873'];

function angry(boss: Boss): boolean {
  'worklet';
  return boss.hp <= boss.maxHp / 2;
}

export function attackHermit(world: BubbleWorld, boss: Boss, events: BubbleEvent[]): void {
  'worklet';
  const otter = world.otter;
  // 해달이 바닥에 없으면 뛰어올라도 닿지 않으니 가시를 던진다
  const otterOnFloor = otter.y >= FLOOR_Y - 2;
  if (boss.nextAttack === 0 || !otterOnFloor) {
    throwSpikes(world, boss.x, boss.y - HEIGHT + 8, otter.x, angry(boss) ? 5 : 3);
    events.push({ type: 'bossThrow' });
  } else {
    boss.vy = -BOSS_LEAP_SPEED;
    boss.grounded = false;
    boss.dir = otter.x < boss.x ? -1 : 1;
    events.push({ type: 'bossLeap' });
  }
  boss.nextAttack = 1 - boss.nextAttack;
}

// 땅에서는 걷고 벽에서 돌아선다. 공중에서는 뛴 방향으로 빠르게 날아가다 쿵 착지한다 (공중이면 true)
export function moveHermit(world: BubbleWorld, boss: Boss, dt: number, events: BubbleEvent[]): boolean {
  'worklet';
  const speed = (angry(boss) ? BOSS_ANGRY_SPEED : BOSS_SPEED) * (boss.grounded ? 1 : 2.4);
  boss.x += boss.dir * speed * dt;
  if (boss.x <= MIN_X || boss.x >= MAX_X) {
    boss.x = Math.min(MAX_X, Math.max(MIN_X, boss.x));
    boss.dir = -boss.dir;
  }
  if (boss.grounded) return false;
  boss.vy += BOSS_GRAVITY * dt;
  boss.y += boss.vy * dt;
  if (boss.y >= FLOOR_Y) {
    boss.y = FLOOR_Y;
    boss.vy = 0;
    boss.grounded = true;
    spawnBurst(world.particles, {
      x: boss.x,
      y: FLOOR_Y,
      count: 16,
      colors: DUST_COLORS,
      speed: 180,
      upward: true,
      size: 4,
      life: 0.5,
      gravity: true,
    });
    events.push({ type: 'bossLand' });
  }
  return true;
}
