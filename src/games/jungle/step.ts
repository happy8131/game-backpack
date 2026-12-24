import { updateParticles } from '../action/particles';
import type { TouchInput } from '../action/touch-input';
import { updateCamera } from './camera';
import { grabCoconut, hitWithHeldCoconut, nearbyCoconut, throwCoconut, updateCoconuts } from './carry';
import { resolveCombat } from './combat';
import { stepDown } from './damage';
import { updateEnemies } from './enemies';
import { WALK_SPEED } from './physics';
import { startRoll, stepPlayer, type JungleAction } from './player';
import { checkProgress, collectFruits } from './progress';
import type { JungleEvent, JungleWorld } from './world';

// 정글 모험 한 프레임 (worklet)

function anyPress(touch: TouchInput): boolean {
  'worklet';
  return touch.presses > 0 || touch.jumpPresses > 0 || touch.shootPresses > 0;
}

function readAction(touch: TouchInput): JungleAction {
  'worklet';
  const dir = touch.right && !touch.left ? 1 : touch.left && !touch.right ? -1 : 0;
  return { dir, jumpPressed: touch.jumpPresses > 0, jumpHeld: touch.jumpHeld };
}

// 구르기 버튼: 들고 있으면 던지기, 발밑에 코코넛이 있으면 집기, 아니면 구르기
function pressRollButton(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  if (world.player.carrying >= 0) {
    throwCoconut(world, events);
    return;
  }
  const nearby = nearbyCoconut(world);
  if (nearby >= 0) {
    grabCoconut(world, nearby, events);
    return;
  }
  startRoll(world, events);
}

function stepRunning(world: JungleWorld, dt: number, touch: TouchInput, events: JungleEvent[]): void {
  'worklet';
  const action = readAction(touch);
  if (touch.shootPresses > 0) pressRollButton(world, events);
  const prevBottom = world.player.y;
  stepPlayer(world, dt, action, events);
  updateCoconuts(world, dt, events);
  updateEnemies(world, dt);
  hitWithHeldCoconut(world, events);
  resolveCombat(world, prevBottom, action.jumpHeld, events);
  if (world.phase !== 'running') return;
  collectFruits(world, events);
  checkProgress(world, events);
}

export function stepJungle(world: JungleWorld, dt: number, touch: TouchInput, events: JungleEvent[]): void {
  'worklet';
  world.time += dt;
  world.particles = updateParticles(world.particles, dt);
  world.shake = Math.max(0, world.shake - dt);
  world.invincible = Math.max(0, world.invincible - dt);

  switch (world.phase) {
    case 'ready':
      updateCamera(world, dt, true);
      // 처음 누르면 시작 (이 누름으로는 점프하지 않는다)
      if (anyPress(touch)) {
        world.phase = 'running';
        events.push({ type: 'start' });
      }
      return;
    case 'running':
      stepRunning(world, dt, touch, events);
      updateCamera(world, dt, false);
      return;
    case 'down':
      updateEnemies(world, dt);
      updateCoconuts(world, dt, events);
      stepDown(world, dt, events);
      // 다시 시작했으면 화면을 바로 깃발 자리로
      if ((world.phase as string) === 'running') updateCamera(world, dt, true);
      return;
    case 'cleared':
      // 결승을 지나 조금 더 걸어간다
      world.clearTime += dt;
      world.player.facing = 1;
      if (world.player.x < world.level.length - 20) world.player.x += WALK_SPEED * 0.6 * dt;
      world.player.walkCycle += WALK_SPEED * 0.6 * dt;
      updateEnemies(world, dt);
      return;
    case 'failed':
      return;
  }
}
