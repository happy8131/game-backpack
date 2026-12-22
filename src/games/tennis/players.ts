import { sideOfBall } from './ball';
import { COURT, HIT_MAX_Z, IDEAL_FRONT, PLAYER_SPEED, REACH } from './physics';
import type { Player, Side, TennisWorld } from './world';

// 선수가 갈 수 있는 곳: 자기 쪽 코트와 그 뒤 (네트에서 조금 떨어져서)
export function clampPlayer(player: Player, side: Side): void {
  'worklet';
  player.x = Math.max(8, Math.min(352, player.x));
  if (side === 'me') player.y = Math.max(COURT.netY + 22, Math.min(632, player.y));
  else player.y = Math.max(8, Math.min(COURT.netY - 22, player.y));
}

// 조이스틱으로 내 선수를 움직인다 (미는 세기만큼 빠르게)
export function moveMe(world: TennisWorld, stickX: number, stickY: number, dt: number): void {
  'worklet';
  world.me.x += stickX * PLAYER_SPEED * dt;
  world.me.y += stickY * PLAYER_SPEED * dt;
  clampPlayer(world.me, 'me');
  world.me.run = Math.abs(stickX) + Math.abs(stickY) > 0.2 ? world.me.run + dt : 0;
}

// 목표 자리로 speed만큼 다가간다 (상대 선수)
export function moveToward(player: Player, x: number, y: number, speed: number, dt: number): void {
  'worklet';
  const dx = x - player.x;
  const dy = y - player.y;
  const distance = Math.hypot(dx, dy);
  const step = speed * dt;
  player.run = distance > 1 ? player.run + dt : 0;
  if (distance <= step) {
    player.x = x;
    player.y = y;
    return;
  }
  player.x += (dx / distance) * step;
  player.y += (dy / distance) * step;
}

// 공이 알맞은 자리(몸 앞 IDEAL_FRONT)에서 앞뒤로 얼마나 벗어났는지 (REACH 단위). 음수 = 아직 덜 옴(이름), 양수 = 지나감(늦음)
export function timingOffset(world: TennisWorld, side: Side): number {
  'worklet';
  const ball = world.ball;
  if (side === 'me') return (ball.y - (world.me.y - IDEAL_FRONT)) / REACH;
  return (world.ai.y + IDEAL_FRONT - ball.y) / REACH;
}

// 미리 눌러 둔 치기는 공이 알맞은 자리에 왔을 때(또는 곧 지나가거나 기억이 끝날 때) 친다
export function readyToSwing(world: TennisWorld, side: Side, lastChance: boolean): boolean {
  'worklet';
  return lastChance || timingOffset(world, side) >= -0.15;
}

// side 선수가 지금 공을 칠 수 있는지: 자기 쪽으로 오는 살아 있는 공이 라켓 닿는 거리·높이 안.
// 서브는 한 번 튄 뒤에만, 두 번 튄 공은 못 친다
export function canHit(world: TennisWorld, side: Side): boolean {
  'worklet';
  const ball = world.ball;
  if (ball.dead || !ball.visible || ball.lastHitter === side) return false;
  if (sideOfBall(ball) !== side) return false;
  if (ball.bounces > 1 || (ball.serve && ball.bounces === 0)) return false;
  if (ball.z > HIT_MAX_Z) return false;
  const player = side === 'me' ? world.me : world.ai;
  return Math.hypot(ball.x - player.x, ball.y - player.y) <= REACH;
}
