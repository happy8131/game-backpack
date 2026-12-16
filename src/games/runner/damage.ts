import { spawnBurst } from '../action/particles';
import { INVINCIBLE_SECONDS, SHAKE_SECONDS } from './physics';
import { HIT_PENALTY } from './scoring';
import type { RunnerEvent, RunnerWorld } from './world';

// 하트를 잃는 공통 처리 (worklet): 점수, 무적, 흔들림, 하트를 다 잃으면 실패. 장애물(obstacles.ts)과 턱 벽(player.ts)이 쓴다
export function hurt(world: RunnerWorld, events: RunnerEvent[], x: number, y: number, colors: readonly string[]): void {
  'worklet';
  world.hits += 1;
  world.hearts -= 1;
  world.score = Math.max(0, world.score - HIT_PENALTY);
  world.invincible = INVINCIBLE_SECONDS;
  world.shake = SHAKE_SECONDS;
  spawnBurst(world.particles, {
    x, y, count: 14, colors, speed: 260, upward: false, size: 5, life: 0.45, gravity: true,
  });
  if (world.hearts <= 0) {
    world.phase = 'failed';
    events.push({ type: 'fail', reason: 'hearts' });
  } else {
    events.push({ type: 'hit', hearts: world.hearts, score: world.score });
  }
}
