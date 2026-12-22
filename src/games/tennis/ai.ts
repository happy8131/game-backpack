import { landedIn, moveBall } from './ball';
import { clampPlayer, moveToward, timingOffset } from './players';
import { AI_NET_MISTAKE_SHARE, COURT, IDEAL_FRONT, MISTIME_SPREAD } from './physics';
import { launchBall, launchIntoNet } from './shot';
import type { TennisEvent, TennisWorld } from './world';

const PREDICT_STEP = 1 / 60;
const PREDICT_STEPS = 240;
// 튄 뒤 이 높이까지 내려온 공을 친다
const COMFORT_Z = 42;

// 내가 친 공이 어디로 올지 미리 날려 보고 받을 자리를 정한다. 아웃될 공은 실력만큼 알아보고 안 친다
export function planAi(world: TennisWorld): void {
  'worklet';
  world.aiPlanned = true;
  const sim = { ...world.ball };
  let bounced = false;
  let inside = true;
  let steps = 0;
  for (let index = 0; index < PREDICT_STEPS; index++) {
    steps = index + 1;
    const result = moveBall(sim, PREDICT_STEP);
    if (result === 'net') {
      world.aiChasing = false;
      return;
    }
    if (result === 'bounce') {
      if (!bounced) {
        bounced = true;
        inside = landedIn(sim, sim.x, sim.y);
      } else break;
    }
    if (bounced && sim.vz < 0 && sim.z <= COMFORT_Z) break;
    if (sim.y <= 14) break;
  }
  const opponent = world.config.opponent;
  if (!inside && Math.random() < opponent.accuracy) {
    world.aiChasing = false;
    return;
  }
  world.aiChasing = true;
  world.aiTargetX = sim.x;
  world.aiTargetY = Math.max(8, Math.min(COURT.netY - 22, sim.y - IDEAL_FRONT));
  // 공이 올 때까지 갈 수 있는 거리에 비해 얼마나 멀리 뛰어야 하는지
  const run = Math.hypot(world.aiTargetX - world.ai.x, world.aiTargetY - world.ai.y);
  world.aiHurry = Math.min(1, run / Math.max(10, opponent.speed * steps * PREDICT_STEP));
}

// 상대가 친다: 내가 없는 쪽을 노리고, 실력이 낮을수록 빗나간다
export function aiHit(world: TennisWorld, events: TennisEvent[]): void {
  'worklet';
  const { ball, ai, me } = world;
  const opponent = world.config.opponent;
  const off = Math.max(-1.3, Math.min(1.3, timingOffset(world, 'ai')));
  const halfWidth = (COURT.right - COURT.left) / 2;
  let toward = me.x < COURT.centerX ? 1 : -1;
  if (Math.random() < 0.25) toward = -toward;
  const wide = 0.2 + opponent.aimWide * 0.65 * Math.random();
  // 실수: 실력이 낮을수록, 급하게 뛰어가 받은 공일수록 자주 (한 번 칠 때마다 확률). 실수하면 옆줄이나 끝줄 밖으로
  const error = 1 - opponent.accuracy;
  const mistake = Math.random() < error * (0.6 + world.aiHurry);
  let targetX = COURT.centerX + toward * halfWidth * wide + (Math.random() * 2 - 1) * error * 40 - off * MISTIME_SPREAD * 0.5;
  let depth = 0.55 + Math.random() * 0.37;
  // 실수: 네트에 걸리거나(AI_NET_MISTAKE_SHARE), 옆줄·끝줄 밖으로
  const intoNet = mistake && Math.random() < AI_NET_MISTAKE_SHARE;
  if (mistake && !intoNet) {
    if (Math.random() < 0.5) targetX = COURT.centerX + toward * (halfWidth + 12 + Math.random() * 30);
    else depth = 1.05 + Math.random() * 0.15;
  }
  const targetY = COURT.netY + depth * (COURT.bottom - COURT.netY);
  if (intoNet) launchIntoNet(ball, 'ai', targetX, 360 + opponent.power * 160);
  else launchBall(ball, 'ai', targetX, targetY, 360 + opponent.power * 160, false);
  ai.swing = 0.28;
  world.aiChasing = false;
  events.push({ type: 'hit', side: 'ai', serve: false, quality: null });
}

// 상대 움직임: 받으러 가거나, 할 일이 없으면 끝줄 가운데로 돌아간다
export function moveAi(world: TennisWorld, dt: number): void {
  'worklet';
  const speed = world.config.opponent.speed;
  if (world.aiChasing) moveToward(world.ai, world.aiTargetX, world.aiTargetY, speed, dt);
  else moveToward(world.ai, COURT.centerX, COURT.top - 8, speed * 0.6, dt);
  clampPlayer(world.ai, 'ai');
}
