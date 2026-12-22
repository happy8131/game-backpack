import {
  COURT,
  MISTIME_SPREAD,
  NET_CHANCE_MAX,
  NET_MISTIME_FROM,
  SHOT_SPEED,
  SHOT_SPEED_DEEP,
  SHOT_SPEED_SOFT,
  SWING_CONTACT_AT,
  SWING_TIME,
} from './physics';
import { timingOffset } from './players';
import { launchBall, launchIntoNet } from './shot';
import type { TennisEvent, TennisWorld } from './world';

// 내가 친다: 누를 때 조이스틱 좌우 = 공이 갈 쪽, 위로 밀면 깊고 빠르게, 아래로 당기면 짧고 느리게.
// 공이 몸 앞 알맞은 자리가 아니면(너무 일찍·늦게) 옆으로 빗나간다
export function hitByMe(world: TennisWorld, events: TennisEvent[]): void {
  'worklet';
  const { ball, me } = world;
  const off = Math.max(-1.3, Math.min(1.3, timingOffset(world, 'me')));
  const halfWidth = (COURT.right - COURT.left) / 2;
  const up = Math.max(0, -world.aimY);
  const down = Math.max(0, world.aimY);
  const wobble = (Math.random() * 2 - 1) * Math.abs(off);
  const targetX = COURT.centerX + world.aimX * halfWidth * 0.95 + off * MISTIME_SPREAD + wobble * 18;
  const depth = 0.72 + up * 0.2 - down * 0.42;
  const targetY = COURT.netY - depth * (COURT.netY - COURT.top) + wobble * 30;
  const speed = SHOT_SPEED + up * SHOT_SPEED_DEEP - down * SHOT_SPEED_SOFT;
  // 타이밍이 많이 어긋나면 네트에 걸릴 수 있다 (어긋날수록 자주)
  const netChance = Math.max(0, Math.min(1, (Math.abs(off) - NET_MISTIME_FROM) / 0.6)) * NET_CHANCE_MAX;
  if (Math.random() < netChance) launchIntoNet(ball, 'me', targetX, speed);
  else launchBall(ball, 'me', targetX, targetY, speed, false);
  // 미리 눌러 젖히는 중이었으면 바로 '맞히는 순간' 그림으로 넘긴다. 아니면 젖히기부터
  const contactLeft = SWING_TIME * (1 - SWING_CONTACT_AT);
  me.swing = me.swing > contactLeft ? contactLeft : SWING_TIME;
  world.pressLeft = 0;
  world.aiPlanned = false;
  world.aiChasing = false;
  world.aiDelay = world.config.opponent.reaction;
  events.push({ type: 'hit', side: 'me', serve: false, quality: null });
}
