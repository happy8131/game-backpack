import { spawnConfetti } from '../action/particles';
import { BUBBLE_WORLD_SIZE, CLEAR_DELAY_SECONDS, FRUIT_RAIN_SECONDS, HURRY_SECONDS } from './physics';
import type { BubbleEvent, BubbleWorld } from './world';

// 판 끝내기 (worklet): 남은 적·갇힌 적·살아 있는 보스가 없으면, 간식(보스 판은 과일 비)을 주울 시간을 잠깐 준 뒤 클리어.
// 물살 경고: 보스 판이 아닌데 한 판이 HURRY_SECONDS를 넘기면 남은 적이 모두 화가 나서 빨라진다
const CONFETTI_COLORS = ['#ffd166', '#06d6a0', '#4cc9f0', '#f72585', '#ffffff'];

function anyoneLeft(world: BubbleWorld): boolean {
  'worklet';
  if (world.boss !== null && world.boss.hp > 0) return true;
  if (world.enemies.length > 0) return true;
  for (const bubble of world.bubbles) if (bubble.captive !== null) return true;
  return false;
}

export function updateRound(world: BubbleWorld, events: BubbleEvent[]): void {
  'worklet';
  if (!world.hurried && world.phase === 'playing' && world.time >= HURRY_SECONDS) {
    world.hurried = true;
    for (const enemy of world.enemies) enemy.angry = true;
    for (const bubble of world.bubbles) if (bubble.captive !== null) bubble.captiveAngry = true;
    events.push({ type: 'hurry' });
  }
  if (world.phase === 'playing' && !anyoneLeft(world)) {
    world.phase = 'clearing';
    world.lastKillAt = world.time;
  }
  // 보스 판은 과일 비를 주울 시간을 더 준다
  const delay = world.boss !== null ? FRUIT_RAIN_SECONDS : CLEAR_DELAY_SECONDS;
  if (world.phase === 'clearing' && world.time - world.lastKillAt >= delay) {
    world.phase = 'cleared';
    spawnConfetti(world.particles, BUBBLE_WORLD_SIZE.width, CONFETTI_COLORS);
    events.push({ type: 'clear', score: world.score, hits: world.hits });
  }
}
