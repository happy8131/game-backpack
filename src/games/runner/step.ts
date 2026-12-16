import { spawnConfetti, updateParticles } from '../action/particles';
import type { TouchInput } from '../action/touch-input';
import { collectCoins } from './coins';
import { readRunnerAction } from './controls';
import { updateCamera } from './camera';
import { slopeSpeedAt } from './ground';
import { checkObstacles, moveObstacles } from './obstacles';
import { speedAt } from './pace';
import { RUNNER_WORLD_SIZE } from './physics';
import { jump, movePlayer, slide } from './player';
import { playerCenter, updateClouds } from './terrain';
import type { RunnerEvent, RunnerWorld } from './world';

// 러너 한 프레임 (worklet): 조작 → 움직임 → 장애물 → 동전 → 결승선.
// 조작 해석은 controls.ts, 사람 움직임은 player.ts, 장애물은 obstacles.ts, 동전은 coins.ts
const CONFETTI_COLORS = ['#e5484d', '#ffd23f', '#3c87f7', '#30a46c', '#f76b15', '#8e4ec6'] as const;

// 지금 속도: 코스 안에서 조금씩 빨라지고(pace.ts), 오르막은 느리게·내리막은 빠르게(ground.ts)
function updateSpeed(world: RunnerWorld): void {
  'worklet';
  const base = speedAt(world.baseSpeed, world.ramp, world.courseLength, world.distance);
  world.speed = base * slopeSpeedAt(world.ground, playerCenter(world));
}

// 러너 한 프레임
export function stepRunner(world: RunnerWorld, dt: number, touch: TouchInput, events: RunnerEvent[]): void {
  'worklet';
  world.time += dt;
  world.particles = updateParticles(world.particles, dt);
  world.shake = Math.max(0, world.shake - dt);
  world.invincible = Math.max(0, world.invincible - dt);
  updateClouds(world, dt);
  updateCamera(world, dt, world.phase === 'ready');

  switch (world.phase) {
    case 'ready':
      // 처음 누르면 달리기 시작 (이 누름으로는 점프하지 않는다)
      if (touch.presses > 0) {
        world.phase = 'running';
        events.push({ type: 'start' });
      }
      return;

    case 'running': {
      const action = readRunnerAction(world.control, touch, dt);
      if (action === 'jump') jump(world, events);
      else if (action === 'slide') slide(world, events);
      movePlayer(world, dt, events);
      updateSpeed(world);
      world.distance += world.speed * dt;
      moveObstacles(world, dt);
      checkObstacles(world, events);
      collectCoins(world, events);
      if (world.phase === 'running' && world.distance >= world.courseLength) {
        world.phase = 'cleared';
        const before = world.particles.length;
        spawnConfetti(world.particles, RUNNER_WORLD_SIZE.width, CONFETTI_COLORS);
        // 꽃가루는 화면 위에서 내린다 (세계 좌표로 바꿔 둠)
        for (let i = before; i < world.particles.length; i++) world.particles[i].y += world.camera;
        events.push({ type: 'clear', hits: world.hits, score: world.score, coins: world.coinsTaken });
      }
      return;
    }

    case 'cleared':
      // 결승선을 지나서도 계속 달리며 축하 (더 부딪히지 않음)
      movePlayer(world, dt, events);
      updateSpeed(world);
      world.distance += world.speed * dt;
      moveObstacles(world, dt);
      return;

    case 'failed':
      // 공중에서 실패했으면 땅까지 떨어진다
      movePlayer(world, dt, events);
      return;
  }
}
