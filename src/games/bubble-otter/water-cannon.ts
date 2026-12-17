import { boxesOverlap } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { bossBox } from './boss';
import { damageBoss } from './boss-combat';
import { enemyBox, type Enemy } from './enemies';
import { maybeDropItems } from './items';
import { BUBBLE_WORLD_SIZE, CANNON_DAMAGE, JET_HEIGHT, JET_LENGTH, JET_SPEED, OTTER_HEIGHT, TILE } from './physics';
import { KILL_POINTS, TRAP_POINTS } from './scoring';
import { spawnTreat } from './treats';
import type { BubbleEvent, BubbleWorld } from './world';

// 물대포 (worklet): 물대포가 남아 있으면 쏘기 버튼이 방울 대신 물대포를 쏜다.
// 곧게 빠르게 날아가 처음 닿은 적을 바로 잡고(가두기 없이 간식으로), 보스에게는 체력 2를 깎는다. 벽에 닿으면 흩어진다
export type Jet = { x: number; y: number; vx: number };

const SPLASH_COLORS = ['#7fd3ff', '#d6f3ff', '#ffffff'];
const MIN_X = TILE;
const MAX_X = BUBBLE_WORLD_SIZE.width - TILE;

export function fireJet(world: BubbleWorld, events: BubbleEvent[]): void {
  'worklet';
  const otter = world.otter;
  world.jets.push({ x: otter.x + otter.facing * 12, y: otter.y - OTTER_HEIGHT / 2 - 2, vx: otter.facing * JET_SPEED });
  world.cannonShots -= 1;
  events.push({ type: 'jet', shots: world.cannonShots });
}

function splash(world: BubbleWorld, x: number, y: number): void {
  'worklet';
  spawnBurst(world.particles, {
    x,
    y,
    count: 10,
    colors: SPLASH_COLORS,
    speed: 150,
    upward: false,
    size: 3,
    life: 0.35,
    gravity: true,
  });
}

function jetBox(jet: Jet): { x: number; y: number; width: number; height: number } {
  'worklet';
  return { x: jet.x - JET_LENGTH / 2, y: jet.y - JET_HEIGHT / 2, width: JET_LENGTH, height: JET_HEIGHT };
}

// 물대포에 맞은 적: 바로 잡혀 간식이 된다 (가두기 점수도 함께 줘서 별 기준과 맞춘다)
function knockOut(world: BubbleWorld, enemy: Enemy, events: BubbleEvent[]): void {
  'worklet';
  world.score += TRAP_POINTS + KILL_POINTS[enemy.kind];
  spawnTreat(world, enemy.kind, enemy.x, enemy.y - 6);
  world.lastKillAt = world.time;
  events.push({ type: 'kill', count: 1 });
  maybeDropItems(world, 1, enemy.x, enemy.y - 6);
}

export function updateJets(world: BubbleWorld, dt: number, events: BubbleEvent[]): void {
  'worklet';
  const kept: Jet[] = [];
  for (const jet of world.jets) {
    jet.x += jet.vx * dt;
    if (jet.x <= MIN_X || jet.x >= MAX_X) {
      splash(world, Math.min(MAX_X, Math.max(MIN_X, jet.x)), jet.y);
      continue;
    }
    const box = jetBox(jet);
    let hitIndex = -1;
    for (let index = 0; index < world.enemies.length; index += 1) {
      if (boxesOverlap(box, enemyBox(world.enemies[index]))) {
        hitIndex = index;
        break;
      }
    }
    if (hitIndex >= 0) {
      const enemy = world.enemies[hitIndex];
      world.enemies.splice(hitIndex, 1);
      knockOut(world, enemy, events);
      splash(world, jet.x, jet.y);
      continue;
    }
    const boss = world.boss;
    if (boss !== null && boss.hp > 0 && boxesOverlap(box, bossBox(boss))) {
      damageBoss(world, CANNON_DAMAGE, events);
      splash(world, jet.x, jet.y);
      continue;
    }
    kept.push(jet);
  }
  world.jets = kept;
}
