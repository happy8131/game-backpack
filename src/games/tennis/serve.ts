import { COURT, SERVE_OFFSET_X, SERVE_SPEED, SERVE_TOSS_TIME, SWING_TIME } from './physics';
import { matchPointFor } from './score';
import { launchBall } from './shot';
import type { Side, TennisEvent, TennisWorld } from './world';

// 받는 쪽이 서는 곳: 서비스 박스 가운데쯤 끝줄
const RECEIVER_OFFSET_X = 70;

// 다음 점 준비: 서브는 한 점마다 번갈아 (개발 결정). 게임 안 점수 합이 짝수면 오른쪽(듀스 코트), 홀수면 왼쪽에서 넣는다
export function setupServe(world: TennisWorld, events: TennisEvent[]): void {
  'worklet';
  const score = world.score;
  const server: Side = score.pointNumber % 2 === 0 ? 'me' : 'ai';
  const deuceCourt = (score.mePoints + score.aiPoints) % 2 === 0;
  world.server = server;
  // 각자 자기 오른쪽이 듀스 코트: 나(위를 봄)는 화면 오른쪽(+x), 상대(아래를 봄)는 화면 왼쪽(-x)
  const sign = server === 'me' ? (deuceCourt ? 1 : -1) : deuceCourt ? -1 : 1;
  const serverX = COURT.centerX + sign * SERVE_OFFSET_X;
  const receiverX = COURT.centerX - sign * RECEIVER_OFFSET_X;
  if (server === 'me') {
    world.me.x = serverX;
    world.me.y = COURT.bottom + 14;
    world.ai.x = receiverX;
    world.ai.y = COURT.top - 6;
  } else {
    world.ai.x = serverX;
    world.ai.y = COURT.top - 14;
    world.me.x = receiverX;
    world.me.y = COURT.bottom + 6;
  }
  // 대각선 서비스 박스: 서버가 오른쪽(+x)에 서면 왼쪽 절반
  world.ball.serveBoxLeft = serverX > COURT.centerX;
  world.ball.visible = false;
  world.ball.dead = true;
  world.toss = -1;
  world.pressLeft = 0;
  world.aiChasing = false;
  world.aiPlanned = false;
  world.phase = 'serve';
  world.phaseTime = 0;
  const matchPoint = world.config.callMatchPoint ? matchPointFor(score, world.config.gamesPerSet, world.config.setsToWin) : null;
  events.push({ type: 'serveTurn', server, matchPoint });
}

// 공을 올린 뒤 SERVE_TOSS_TIME이 지나면 대각선 서비스 박스로 친다. 내 서브는 조이스틱 좌우로 방향을 정한다
export function hitServe(world: TennisWorld, events: TennisEvent[]): void {
  'worklet';
  const server = world.server === 'me' ? world.me : world.ai;
  const ball = world.ball;
  const boxLeft = ball.serveBoxLeft;
  const boxMin = boxLeft ? COURT.left : COURT.centerX;
  const boxMax = boxLeft ? COURT.centerX : COURT.right;
  const boxCenter = (boxMin + boxMax) / 2;
  const boxHalf = (boxMax - boxMin) / 2;
  let aim: number;
  if (world.server === 'me') aim = world.aimX;
  else aim = (Math.random() * 2 - 1) * (0.3 + world.config.opponent.aimWide * 0.6);
  const targetX = Math.max(boxMin + 12, Math.min(boxMax - 12, boxCenter + aim * boxHalf * 0.8));
  const targetY = world.server === 'me' ? COURT.serviceTop + 22 : COURT.serviceBottom - 22;
  ball.x = server.x;
  ball.y = server.y + (world.server === 'me' ? -6 : 6);
  ball.z = 55;
  const speed = world.server === 'me' ? SERVE_SPEED : SERVE_SPEED * (0.82 + world.config.opponent.power * 0.22);
  launchBall(ball, world.server, targetX, targetY, speed, true);
  server.swing = SWING_TIME;
  world.toss = -1;
  world.phase = 'rally';
  world.phaseTime = 0;
  world.aiPlanned = false;
  world.aiDelay = world.server === 'me' ? world.config.opponent.reaction : 0;
  events.push({ type: 'hit', side: world.server, serve: true });
}

// 서브를 올리는 동안 공 높이 (그리기용): 서버 머리 위로 올라갔다 내려온다
export function tossHeight(toss: number): number {
  'worklet';
  const progress = Math.min(1, toss / SERVE_TOSS_TIME);
  return 30 + Math.sin(progress * Math.PI * 0.85) * 46;
}
