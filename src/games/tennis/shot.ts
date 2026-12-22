import { COURT, GRAVITY, NET_HEIGHT } from './physics';
import type { Ball, Side } from './world';

// 공을 (targetX, targetY)에 떨어지게 친다: 땅에서 잰 거리를 speed로 가는 시간 T 동안 날아가게 위로 던지는 빠르기를 구한다.
// 네트를 넉넉히 넘지 못하면 조금씩 느리게(높게) 바꾼다. keepLow면 고치지 않는다 (잘못 맞은 서브는 네트에 걸릴 수 있게)
export function launchBall(ball: Ball, hitter: Side, targetX: number, targetY: number, speed: number, serve: boolean, keepLow = false): void {
  'worklet';
  const dx = targetX - ball.x;
  const dy = targetY - ball.y;
  const distance = Math.max(40, Math.hypot(dx, dy));
  let flight = distance / speed;
  for (let tries = 0; tries < (keepLow ? 0 : 8); tries++) {
    const vz = (-ball.z + 0.5 * GRAVITY * flight * flight) / flight;
    const vy = dy / flight;
    const toNet = vy !== 0 ? (COURT.netY - ball.y) / vy : -1;
    if (toNet <= 0 || toNet >= flight) break;
    const atNet = ball.z + vz * toNet - 0.5 * GRAVITY * toNet * toNet;
    if (atNet >= NET_HEIGHT + 10) break;
    flight *= 1.12;
  }
  ball.vx = dx / flight;
  ball.vy = dy / flight;
  ball.vz = (-ball.z + 0.5 * GRAVITY * flight * flight) / flight;
  ball.lastHitter = hitter;
  ball.bounces = 0;
  ball.serve = serve;
  ball.dead = false;
  ball.visible = true;
}

// 네트에 걸리는 실수 공: 네트 바로 너머를 낮게 노려 네트를 못 넘는다
export function launchIntoNet(ball: Ball, hitter: Side, targetX: number, speed: number): void {
  'worklet';
  const targetY = COURT.netY + (hitter === 'me' ? -10 : 10);
  ball.z = Math.min(ball.z, 26);
  launchBall(ball, hitter, targetX, targetY, speed * 1.1, false, true);
}
