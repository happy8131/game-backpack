import { boxesOverlap, shrinkBox } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { bossBox } from './boss';
import { enemyBox } from './enemies';
import { HURT_BOUNCE_SPEED, INVINCIBLE_SECONDS, OTTER_HEIGHT, OTTER_WIDTH, SPIKE_RADIUS } from './physics';
import { HIT_PENALTY } from './scoring';
import type { BubbleEvent, BubbleWorld } from './world';

// 해달이 적·보스·성게 가시에 닿았을 때 (worklet): 하트 1개를 잃고 잠깐 무적, 위로 살짝 튕긴다. 하트가 없으면 실패
const HURT_COLORS = ['#ff6b6b', '#ffd2d2'];

type Box = { x: number; y: number; width: number; height: number };

// 해달 몸에 닿은 것이 있는지: 적, 살아 있는 보스, 가시
function touchesDanger(world: BubbleWorld, body: Box): boolean {
  'worklet';
  for (const enemy of world.enemies) if (boxesOverlap(body, shrinkBox(enemyBox(enemy), 2))) return true;
  const boss = world.boss;
  if (boss !== null && boss.hp > 0 && boxesOverlap(body, bossBox(boss))) return true;
  // 중력이 있는 것(가시·물방울)은 떨어지는 동안만 아프다 (보스 바로 위에 있어도 던지자마자 맞지는 않는다)
  for (const spike of world.spikes) {
    if (spike.gravity > 0 && spike.vy <= 0) continue;
    const spikeBox = { x: spike.x - SPIKE_RADIUS, y: spike.y - SPIKE_RADIUS, width: SPIKE_RADIUS * 2, height: SPIKE_RADIUS * 2 };
    if (boxesOverlap(body, spikeBox)) return true;
  }
  return false;
}

export function hurtOtterByEnemies(world: BubbleWorld, dt: number, events: BubbleEvent[]): void {
  'worklet';
  world.invincible = Math.max(0, world.invincible - dt);
  if (world.invincible > 0 || world.phase === 'failed' || world.phase === 'cleared') return;
  const otter = world.otter;
  // 몸 가장자리는 조금 봐준다
  const body = shrinkBox({ x: otter.x - OTTER_WIDTH / 2, y: otter.y - OTTER_HEIGHT, width: OTTER_WIDTH, height: OTTER_HEIGHT }, 3);
  if (!touchesDanger(world, body)) return;
  world.hearts -= 1;
  world.hits += 1;
  world.score = Math.max(0, world.score - HIT_PENALTY);
  world.invincible = INVINCIBLE_SECONDS;
  otter.vy = -HURT_BOUNCE_SPEED;
  otter.grounded = false;
  spawnBurst(world.particles, {
    x: otter.x,
    y: otter.y - OTTER_HEIGHT / 2,
    count: 10,
    colors: HURT_COLORS,
    speed: 160,
    upward: false,
    size: 3,
    life: 0.4,
    gravity: false,
  });
  events.push({ type: 'hit', hearts: world.hearts });
  if (world.hearts <= 0) {
    world.phase = 'failed';
    events.push({ type: 'fail' });
  }
}
