import { COURT, SERVE_OFFSET_X, SERVE_SPEED, SERVE_SWEET_TIME, SERVE_TIMING_WINDOW, SERVE_TOSS_TIME, SWING_TIME } from './physics';
import { matchPointFor } from './score';
import { launchBall } from './shot';
import type { ServeQuality, Side, TennisEvent, TennisWorld } from './world';

// 받는 쪽이 서는 곳: 서비스 박스 가운데쯤 끝줄
const RECEIVER_OFFSET_X = 70;
// 어긋남 칸 수 (SERVE_TIMING_WINDOW 단위): 이 안이면 딱 맞음, 늦게 이만큼 넘으면 네트
const PERFECT_RANGE = 0.35;
const NET_RANGE = 1.4;
// 올린 공 높이: 손(30)에서 0.5초에 92까지 올라갔다가 1초에 손으로 돌아온다
export const TOSS_HAND = 30;

// 내 서브 그림에 맞춘 공 자리 (2026-12-22 옆모습 그림을 재서): 손에 든 공은 몸 오른쪽 15,
// 딱 맞는 자리는 들어 올린 왼손 바로 위(오른쪽 10)
const MY_HAND_X = 15;
export const MY_RACKET_X = 10;
// 상대 서브 그림에 맞춘 공 자리: 가슴 앞 공(왼쪽 5) → 위로 뻗은 손 위(왼쪽 10)
const AI_HAND_X = -5;
const AI_TOP_X = -10;

// 서버가 공을 올리는 손의 화면 x. 나는 올라가며 라켓 끝 쪽으로 조금 들어온다
export function tossX(world: TennisWorld): number {
  'worklet';
  const progress = world.toss < 0 ? 0 : Math.min(1, world.toss / SERVE_SWEET_TIME);
  // 상대(왼손잡이)는 공을 화면 왼쪽(자기 오른손)에 든다: 가슴 앞 공에서 위로 뻗은 손 위로 (2026-12-23 그림을 재서)
  if (world.server !== 'me') return world.ai.x + AI_HAND_X + (AI_TOP_X - AI_HAND_X) * progress;
  return world.me.x + MY_HAND_X + (MY_RACKET_X - MY_HAND_X) * progress;
}
const TOSS_UP_SPEED = 248;
const TOSS_GRAVITY = 496;

// 다음 점 준비: 서브는 한 점마다 번갈아 (개발 결정). 게임 안 점수 합이 짝수면 오른쪽(듀스 코트), 홀수면 왼쪽에서 넣는다.
// 폴트 뒤 세컨드 서브도 이걸로 다시 준비한다 (serveTry는 부르는 쪽이 정한다)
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
  world.me.run = 0;
  world.ai.run = 0;
  world.aiChasing = false;
  world.aiPlanned = false;
  world.phase = 'serve';
  world.phaseTime = 0;
  const matchPoint = world.config.callMatchPoint ? matchPointFor(score, world.config.gamesPerSet, world.config.setsToWin) : null;
  events.push({ type: 'serveTurn', server, matchPoint });
}

// 서브를 친 때가 가장 좋은 순간에서 얼마나 어긋났는지 (음수 = 일찍, 양수 = 늦게. 1 = SERVE_TIMING_WINDOW초)
export function serveOffset(toss: number): number {
  'worklet';
  return (toss - SERVE_SWEET_TIME) / SERVE_TIMING_WINDOW;
}

export function serveQuality(offset: number): ServeQuality {
  'worklet';
  if (offset >= NET_RANGE) return 'net';
  if (offset > PERFECT_RANGE) return 'low';
  if (offset < -PERFECT_RANGE) return 'long';
  return 'perfect';
}

// 서브 치기: 어긋남에 따라 (사용자 요청)
// - 딱 맞음: 정확하고 강하게 서비스 박스 깊숙이
// - 일찍(공 윗부분): 멀리 날아가 많이 어긋나면 서비스 라인을 넘는다 (폴트)
// - 늦게(공 아랫부분): 낮고 세게 짧게 꽂힌다. 너무 늦으면 네트에 걸린다 (폴트)
// 내 서브는 조이스틱 좌우로 방향을 정한다
export function hitServe(world: TennisWorld, offset: number, events: TennisEvent[]): void {
  'worklet';
  const mine = world.server === 'me';
  const server = mine ? world.me : world.ai;
  const ball = world.ball;
  const quality = serveQuality(offset);
  const boxLeft = ball.serveBoxLeft;
  const boxMin = boxLeft ? COURT.left : COURT.centerX;
  const boxMax = boxLeft ? COURT.centerX : COURT.right;
  const boxCenter = (boxMin + boxMax) / 2;
  const boxHalf = (boxMax - boxMin) / 2;
  const aim = mine ? world.aimX : (Math.random() * 2 - 1) * (0.3 + world.config.opponent.aimWide * 0.6);
  // 공이 가는 방향 (나는 위로 -1, 상대는 아래로 +1)과 서비스 라인
  const dir = mine ? -1 : 1;
  const serviceLine = mine ? COURT.serviceTop : COURT.serviceBottom;
  // 박스 깊숙한 곳 (서비스 라인 24 앞)
  let targetY = serviceLine - dir * 24;
  let targetX = Math.max(boxMin + 12, Math.min(boxMax - 12, boxCenter + aim * boxHalf * 0.8));
  let speed = mine ? SERVE_SPEED : SERVE_SPEED * (0.82 + world.config.opponent.power * 0.22);
  let startZ = 55;
  let keepLow = false;
  if (quality === 'perfect') {
    speed *= 1.12;
  } else if (quality === 'long') {
    // 일찍 칠수록 길게: 1칸 넘게 일찍이면 서비스 라인을 넘는다
    const early = Math.min(2, -offset - PERFECT_RANGE);
    targetY += dir * early * 40;
    targetX += (Math.random() * 2 - 1) * early * 20;
    speed *= 0.95;
  } else if (quality === 'low') {
    // 늦게 칠수록 낮고 세게, 짧게
    const late = offset - PERFECT_RANGE;
    targetY -= dir * late * 60;
    speed *= 1.1 + late * 0.12;
    startZ = 55 - late * 22;
  } else {
    // 너무 늦음: 네트 바로 앞을 겨눈 낮은 공 → 네트에 걸린다
    targetY = COURT.netY + dir * 6;
    speed *= 1.2;
    startZ = 30;
    keepLow = true;
  }
  ball.x = tossX(world);
  ball.y = server.y + (mine ? -6 : 6);
  ball.z = startZ;
  launchBall(ball, world.server, targetX, targetY, speed, true, keepLow);
  server.swing = SWING_TIME;
  world.toss = -1;
  world.phase = 'rally';
  world.phaseTime = 0;
  world.aiPlanned = false;
  world.aiDelay = mine ? world.config.opponent.reaction : 0;
  events.push({ type: 'hit', side: world.server, serve: true, quality });
}

// 올린 공 높이 (그리기·판정용)
export function tossHeight(toss: number): number {
  'worklet';
  const time = Math.max(0, Math.min(SERVE_TOSS_TIME, toss));
  return TOSS_HAND + TOSS_UP_SPEED * time - 0.5 * TOSS_GRAVITY * time * time;
}

// 상대 서브: 올릴 때 이번 어긋남을 정한다 (정확할수록 딱 맞는 순간 가까이)
export function aiServeOffset(world: TennisWorld): number {
  'worklet';
  const spread = 0.4 + (1 - world.config.opponent.accuracy) * 2.4;
  // 첫 서브는 세게(어긋나기 쉽게), 세컨드 서브는 조심해서
  const careful = world.serveTry === 0 ? 1.3 : 0.7;
  return (Math.random() * 2 - 1) * spread * careful;
}
