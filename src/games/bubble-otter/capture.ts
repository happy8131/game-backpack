import { boxesOverlap } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { popBubble, type Bubble } from './bubbles';
import { canTrap, enemyBox, releaseEnemy, type Enemy } from './enemies';
import { BUBBLE_RADIUS, CHAIN_DISTANCE, ESCAPE_SECONDS } from './physics';
import { chainBonus, KILL_POINTS, TRAP_POINTS } from './scoring';
import { maybeDropItems } from './items';
import { spawnTreat } from './treats';
import type { BubbleEvent, BubbleWorld } from './world';

// 가두기·잡기·빠져나오기 (worklet)

const TRAP_COLORS = ['#ffffff', '#bfe7ff'];

// 날아가는 방울에 적이 닿으면 방울에 갇힌다 (방울은 바로 떠오르기 시작)
export function trapEnemies(world: BubbleWorld, events: BubbleEvent[]): void {
  'worklet';
  if (world.enemies.length === 0) return;
  const free: Enemy[] = [];
  for (const enemy of world.enemies) {
    const box = enemyBox(enemy);
    let trapped = false;
    if (!canTrap(enemy)) {
      free.push(enemy);
      continue;
    }
    for (const bubble of world.bubbles) {
      if (bubble.state !== 'shooting' || bubble.captive !== null) continue;
      const bubbleBox = {
        x: bubble.x - BUBBLE_RADIUS,
        y: bubble.y - BUBBLE_RADIUS,
        width: BUBBLE_RADIUS * 2,
        height: BUBBLE_RADIUS * 2,
      };
      if (!boxesOverlap(box, bubbleBox)) continue;
      bubble.captive = enemy.kind;
      bubble.captiveAngry = enemy.angry;
      bubble.trappedAt = bubble.age;
      bubble.state = 'floating';
      bubble.vx = 0;
      world.score += TRAP_POINTS;
      events.push({ type: 'trap' });
      trapped = true;
      break;
    }
    if (!trapped) free.push(enemy);
  }
  world.enemies = free;
}

// 갇힌 지 오래된 적은 방울을 깨고 나와 화가 나서 빨라진다
export function escapeEnemies(world: BubbleWorld, events: BubbleEvent[]): void {
  'worklet';
  const kept: Bubble[] = [];
  for (const bubble of world.bubbles) {
    if (bubble.captive !== null && bubble.age - bubble.trappedAt >= ESCAPE_SECONDS) {
      world.enemies.push(releaseEnemy(world.map, bubble.captive, bubble.x, bubble.y));
      popBubble(world, bubble, events);
      events.push({ type: 'escape' });
      continue;
    }
    kept.push(bubble);
  }
  world.bubbles = kept;
}

// 방울 하나를 터뜨리면 붙어 있는 방울도 함께 터진다 (연쇄). 갇힌 적은 잡혀서 간식으로 바뀐다.
// 터진 방울 수와 잡은 적 수만큼 점수를 더한다
export function popChain(world: BubbleWorld, start: Bubble, events: BubbleEvent[]): void {
  'worklet';
  const popped: Bubble[] = [start];
  const rest: Bubble[] = [];
  for (const bubble of world.bubbles) if (bubble !== start) rest.push(bubble);
  // 넓이 우선으로 붙어 있는 방울을 모은다
  for (let index = 0; index < popped.length; index += 1) {
    const current = popped[index];
    for (let other = rest.length - 1; other >= 0; other -= 1) {
      const dx = rest[other].x - current.x;
      const dy = rest[other].y - current.y;
      if (dx * dx + dy * dy <= CHAIN_DISTANCE * CHAIN_DISTANCE) {
        popped.push(rest[other]);
        rest.splice(other, 1);
      }
    }
  }
  world.bubbles = rest;
  let kills = 0;
  for (const bubble of popped) {
    popBubble(world, bubble, events);
    if (bubble.captive === null) continue;
    kills += 1;
    world.score += KILL_POINTS[bubble.captive];
    spawnTreat(world, bubble.captive, bubble.x, bubble.y + 6);
    spawnBurst(world.particles, {
      x: bubble.x,
      y: bubble.y,
      count: 14,
      colors: TRAP_COLORS,
      speed: 180,
      upward: true,
      size: 4,
      life: 0.5,
      gravity: true,
    });
  }
  if (kills > 0) {
    world.score += chainBonus(kills);
    world.lastKillAt = world.time;
    events.push({ type: 'kill', count: kills });
    maybeDropItems(world, kills, start.x, start.y + 6);
  }
}
