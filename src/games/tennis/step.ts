import type { TouchInput } from '../action/touch-input';
import { aiHit, moveAi, planAi } from './ai';
import { moveBall } from './ball';
import { hitByMe } from './my-hit';
import { canHit, moveMe, readyToSwing } from './players';
import { AI_SERVE_DELAY, FAULT_PAUSE, POINT_PAUSE, PRESS_MEMORY, SERVE_SWEET_TIME, SERVE_TIMING_WINDOW, SERVE_TOSS_TIME, SWING_TIME } from './physics';
import { handleBounce, handleNet } from './points';
import { aiServeOffset, hitServe, serveOffset, setupServe } from './serve';
import type { TennisEvent, TennisWorld } from './world';

// 치기 버튼을 누르면 잠깐 기억해 두고, 그때 조이스틱 방향을 조준으로 쓴다.
// 공이 없어도 라켓은 바로 휘두른다 (2026-12-22 사용자 요청). 내 서브 차례에는 서브 버튼으로만 쓴다
function rememberPress(world: TennisWorld, touch: TouchInput): void {
  'worklet';
  if (touch.shootPresses <= 0) return;
  world.pressLeft = PRESS_MEMORY;
  world.aimX = touch.stickX;
  world.aimY = touch.stickY;
  const myServe = world.phase === 'serve' && world.server === 'me';
  if (!myServe && world.phase !== 'matchOver' && world.me.swing <= 0) world.me.swing = SWING_TIME;
}

// 서브 단계: 서버는 서 있고 받는 쪽만 움직인다.
// 내 서브: 한 번 누르면 공을 올리고, 공이 내려올 때 한 번 더 누르면 친다. 안 치고 공이 손으로 돌아오면 다시 올린다
// 상대 서브: 잠깐 기다렸다 올리고, 올릴 때 정한 어긋남만큼 딱 맞는 순간에서 벗어나 친다
function stepServe(world: TennisWorld, touch: TouchInput, dt: number, events: TennisEvent[]): void {
  'worklet';
  const mine = world.server === 'me';
  if (!mine) moveMe(world, touch.stickX, touch.stickY, dt);
  if (world.toss < 0) {
    const start = mine ? world.pressLeft > 0 : world.phaseTime >= AI_SERVE_DELAY;
    if (start) {
      world.toss = 0;
      world.pressLeft = 0;
      if (!mine) world.aiServeOffset = aiServeOffset(world);
    }
    return;
  }
  world.toss += dt;
  if (mine) {
    if (world.pressLeft > 0) {
      world.pressLeft = 0;
      hitServe(world, serveOffset(world.toss), events);
      return;
    }
  } else if (world.toss >= SERVE_SWEET_TIME + world.aiServeOffset * SERVE_TIMING_WINDOW) {
    hitServe(world, world.aiServeOffset, events);
    return;
  }
  // 공이 손으로 돌아왔다: 다시 올린다 (벌점 없음)
  if (world.toss >= SERVE_TOSS_TIME) world.toss = -1;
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

  // 폴트 뒤: 잠깐 멈췄다 같은 자리에서 세컨드 서브
  if (world.phase === 'pointOver' && world.faultPending && world.phaseTime >= FAULT_PAUSE) {
    world.faultPending = false;
    setupServe(world, events);
    world.serveTry = 1;
    return;
  }
  if (world.phase === 'pointOver' && !world.faultPending && world.phaseTime >= POINT_PAUSE) {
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
    } else {
      world.serveTry = 0;
      setupServe(world, events);
    }
  }
}
