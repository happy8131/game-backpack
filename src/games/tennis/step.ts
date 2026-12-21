import type { TouchInput } from '../action/touch-input';
import { aiHit, moveAi, planAi } from './ai';
import { moveBall } from './ball';
import { hitByMe } from './my-hit';
import { canHit, moveMe, readyToSwing } from './players';
import { AI_SERVE_DELAY, POINT_PAUSE, PRESS_MEMORY, SERVE_TOSS_TIME } from './physics';
import { handleBounce, handleNet } from './points';
import { hitServe, setupServe } from './serve';
import type { TennisEvent, TennisWorld } from './world';

// 치기 버튼을 누르면 잠깐 기억해 두고, 그때 조이스틱 방향을 조준으로 쓴다
function rememberPress(world: TennisWorld, touch: TouchInput): void {
  'worklet';
  if (touch.shootPresses <= 0) return;
  world.pressLeft = PRESS_MEMORY;
  world.aimX = touch.stickX;
  world.aimY = touch.stickY;
}

// 서브 단계: 서버는 서 있고 받는 쪽만 움직인다. 내 서브는 치기 버튼으로 공을 올린다
function stepServe(world: TennisWorld, touch: TouchInput, dt: number, events: TennisEvent[]): void {
  'worklet';
  if (world.server === 'ai') moveMe(world, touch.stickX, touch.stickY, dt);
  if (world.toss < 0) {
    const start = world.server === 'me' ? world.pressLeft > 0 : world.phaseTime >= AI_SERVE_DELAY;
    if (start) {
      world.toss = 0;
      world.pressLeft = 0;
    }
    return;
  }
  world.toss += dt;
  if (world.toss >= SERVE_TOSS_TIME) hitServe(world, events);
}

// 주고받기 단계: 내 움직임·치기, 상대 판단·움직임·치기, 공 날리기와 튐·네트 판정
function stepRally(world: TennisWorld, touch: TouchInput, dt: number, events: TennisEvent[]): void {
  'worklet';
  moveMe(world, touch.stickX, touch.stickY, dt);
  if (world.pressLeft > 0 && canHit(world, 'me') && readyToSwing(world, 'me', world.pressLeft <= dt * 2)) hitByMe(world, events);
  const ball = world.ball;
  if (!ball.dead && ball.lastHitter === 'me') {
    if (world.aiDelay > 0) world.aiDelay -= dt;
    else if (!world.aiPlanned) planAi(world);
  }
  moveAi(world, dt);
  if (canHit(world, 'ai') && readyToSwing(world, 'ai', false)) aiHit(world, events);
}

// 한 프레임 진행 (worklet)
export function stepTennis(world: TennisWorld, dt: number, touch: TouchInput, events: TennisEvent[]): void {
  'worklet';
  world.time += dt;
  world.phaseTime += dt;
  world.pressLeft = Math.max(0, world.pressLeft - dt);
  rememberPress(world, touch);
  world.me.swing = Math.max(0, world.me.swing - dt);
  world.ai.swing = Math.max(0, world.ai.swing - dt);
  if (world.mark) world.mark.age += dt;

  if (world.phase === 'matchOver') return;
  if (world.phase === 'serve') {
    stepServe(world, touch, dt, events);
    return;
  }
  if (world.phase === 'rally') stepRally(world, touch, dt, events);
  else moveMe(world, touch.stickX, touch.stickY, dt);

  // 공은 점이 끝난 뒤에도 굴러가게 둔다
  if (world.ball.visible) {
    const result = moveBall(world.ball, dt);
    if (result === 'net') handleNet(world, events);
    else if (result === 'bounce') handleBounce(world, events);
  }

  if (world.phase === 'pointOver' && world.phaseTime >= POINT_PAUSE) {
    const score = world.score;
    const target = world.config.setsToWin;
    if (score.meSets >= target || score.aiSets >= target) {
      world.phase = 'matchOver';
      events.push({
        type: 'matchEnd',
        won: score.meSets >= target,
        meSets: score.meSets,
        aiSets: score.aiSets,
        meTotal: score.meTotal,
        aiTotal: score.aiTotal,
      });
    } else setupServe(world, events);
  }
}
