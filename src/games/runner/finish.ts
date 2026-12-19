import { spawnConfetti } from '../action/particles';
import { RUNNER_WORLD_SIZE } from './physics';
import type { RunnerEvent, RunnerWorld } from './world';

// 스테이지를 깸 (worklet): 결승선을 지나거나 보스를 쓰러뜨렸을 때. 꽃가루를 뿌리고 결과를 알린다
const CONFETTI_COLORS = ['#e5484d', '#ffd23f', '#3c87f7', '#30a46c', '#f76b15', '#8e4ec6'] as const;

export function clearCourse(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  world.phase = 'cleared';
  const before = world.particles.length;
  spawnConfetti(world.particles, RUNNER_WORLD_SIZE.width, CONFETTI_COLORS);
  // 꽃가루는 화면 위에서 내린다 (세계 좌표로 바꿔 둠)
  for (let i = before; i < world.particles.length; i++) world.particles[i].y += world.camera;
  events.push({ type: 'clear', hits: world.hits, score: world.score, coins: world.coinsTaken });
}
