import { BOUNCE_KEEP_XY, BOUNCE_KEEP_Z, COURT, GRAVITY, NET_HEIGHT } from './physics';
import type { Ball } from './world';

// 공을 dt만큼 날린다. 땅에 닿으면 튀고 'bounce', 네트를 낮게 지나면 네트 앞에 떨어뜨리고 'net'
export function moveBall(ball: Ball, dt: number): 'bounce' | 'net' | null {
  'worklet';
  const startY = ball.y;
  ball.vz -= GRAVITY * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  // 네트: 네트 줄을 지나는 순간 높이가 네트보다 낮으면 걸린다
  if (!ball.dead && (startY - COURT.netY) * (ball.y - COURT.netY) < 0 && ball.z < NET_HEIGHT) {
    ball.y = COURT.netY + (startY > COURT.netY ? 3 : -3);
    ball.vx *= 0.2;
    ball.vy = (startY > COURT.netY ? 1 : -1) * 20;
    return 'net';
  }
  if (ball.z <= 0 && ball.vz < 0) {
    ball.z = 0;
    ball.vz = -ball.vz * BOUNCE_KEEP_Z;
    ball.vx *= BOUNCE_KEEP_XY;
    ball.vy *= BOUNCE_KEEP_XY;
    // 거의 멈춘 공은 그대로 눕힌다
    if (ball.vz < 30) ball.vz = 0;
    return 'bounce';
  }
  return null;
}

// 공이 어느 쪽 코트 위에 있는지
export function sideOfBall(ball: Ball): 'me' | 'ai' {
  'worklet';
  return ball.y >= COURT.netY ? 'me' : 'ai';
}

// 튄 자리가 코트(또는 서브면 서비스 박스) 안인지. 선에 닿으면 안 (공 반지름만큼 너그럽게)
export function landedIn(ball: Ball, x: number, y: number): boolean {
  'worklet';
  const margin = 4;
  const target = ball.lastHitter === 'me' ? 'ai' : 'me';
  let left: number = COURT.left;
  let right: number = COURT.right;
  let near: number = target === 'ai' ? COURT.top : COURT.netY;
  let far: number = target === 'ai' ? COURT.netY : COURT.bottom;
  if (ball.serve) {
    // 서브는 대각선 서비스 박스 (서버가 선 쪽의 반대편 절반)
    if (target === 'ai') near = COURT.serviceTop;
    else far = COURT.serviceBottom;
    if (ball.serveBoxLeft) right = COURT.centerX;
    else left = COURT.centerX;
  }
  return x >= left - margin && x <= right + margin && y >= near - margin && y <= far + margin;
}

// 안에 떨어진 공이 선에서 얼마나 가까운지 (네트 쪽 끝은 선이 아니라 뺀다). 심판 "인!" 판정용
export function distanceToLine(ball: Ball, x: number, y: number): number {
  'worklet';
  const target = ball.lastHitter === 'me' ? 'ai' : 'me';
  let left: number = COURT.left;
  let right: number = COURT.right;
  // 네트에서 먼 쪽 선: 끝줄, 서브면 서비스 라인
  let line: number = target === 'ai' ? COURT.top : COURT.bottom;
  if (ball.serve) {
    line = target === 'ai' ? COURT.serviceTop : COURT.serviceBottom;
    if (ball.serveBoxLeft) right = COURT.centerX;
    else left = COURT.centerX;
  }
  return Math.min(Math.abs(x - left), Math.abs(x - right), Math.abs(y - line));
}
