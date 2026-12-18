import { boxesOverlap } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { bossBox, bossHitByFloating } from './boss';
import { popBubble, type Bubble } from './bubbles';
import { startFruitRain } from './fruit-rain';
import { BOSS_FLASH_SECONDS, BUBBLE_RADIUS } from './physics';
import { BOSS_DEFEAT_POINTS, BOSS_HIT_POINTS } from './scoring';
import type { BubbleEvent, BubbleWorld } from './world';

// 보스와 방울 (worklet): 방울이 보스에 맞으면 터지고 보스 체력이 1 준다. 체력이 0이면 쓰러진다.
// 소라게는 날아가는 방울에만, 떠 있는 보스(문어·가오리·고래)는 아래에서 떠오르는 방울에도 맞는다
const DEFEAT_COLORS = ['#ffd166', '#ef6f4f', '#ffffff', '#f6dca3'];

// 보스 체력을 amount만큼 깎는다 (방울 1, 물대포 2). 체력 1마다 점수, 0이 되면 쓰러뜨린 점수와 함께 쓰러진다
export function damageBoss(world: BubbleWorld, amount: number, events: BubbleEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (boss === null || boss.hp <= 0) return;
  const dealt = Math.min(amount, boss.hp);
  boss.hp -= dealt;
  boss.flash = BOSS_FLASH_SECONDS;
  world.score += BOSS_HIT_POINTS * dealt;
  events.push({ type: 'bossHit', hp: boss.hp, maxHp: boss.maxHp });
  if (boss.hp > 0) return;
  const box = bossBox(boss);
  world.score += BOSS_DEFEAT_POINTS;
  world.lastKillAt = world.time;
  spawnBurst(world.particles, {
    x: boss.x,
    y: box.y + box.height / 2,
    count: 40,
    colors: DEFEAT_COLORS,
    speed: 260,
    upward: false,
    size: 5,
    life: 0.9,
    gravity: true,
  });
  // 남은 부하와 가시는 함께 사라진다
  world.enemies = [];
  world.spikes = [];
  // 판 전체에 과일 비
  startFruitRain(world);
  events.push({ type: 'bossDefeated' });
}

export function hitBossWithBubbles(world: BubbleWorld, events: BubbleEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (boss === null || boss.hp <= 0) return;
  const box = bossBox(boss);
  const floatingHits = bossHitByFloating(boss);
  const kept: Bubble[] = [];
  for (const bubble of world.bubbles) {
    const hit =
      (bubble.state === 'shooting' || floatingHits) &&
      bubble.captive === null &&
      boss.hp > 0 &&
      boxesOverlap(box, {
        x: bubble.x - BUBBLE_RADIUS,
        y: bubble.y - BUBBLE_RADIUS,
        width: BUBBLE_RADIUS * 2,
        height: BUBBLE_RADIUS * 2,
      });
    if (!hit) {
      kept.push(bubble);
      continue;
    }
    popBubble(world, bubble, events);
    damageBoss(world, 1, events);
  }
  world.bubbles = kept;
}
