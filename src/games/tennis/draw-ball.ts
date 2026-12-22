import { Skia } from '@shopify/react-native-skia';

import { fillCircle, strokeCircle, type DrawContext } from '../action/drawing';
import { BALL_RADIUS, SERVE_SWEET_TIME } from './physics';
import { MY_RACKET_X, TOSS_HAND, tossHeight, tossX } from './serve';
import type { TennisWorld } from './world';

const BALL_COLOR = '#e3f24a';
const BALL_EDGE = '#9aa82a';
// 공 높이를 화면에서 위로 띄워 보이는 비율 (위에서 내려다보는 느낌)
export const HEIGHT_LIFT = 0.5;
// 상대 서브: 그림에 맞춘 화면 높이. 가슴 앞 공에서 18, 딱 맞는 자리(위로 뻗은 손 위)에서 54 위 (2026-12-23 그림을 재서)
const AI_TOSS_START_LIFT = 18;
const AI_TOSS_RISE = 0.688;
// 내 서브: 그림에 맞춘 화면 높이. 손(공 높이 TOSS_HAND)에서 20, 딱 맞는 자리(들어 올린 손 위)에서 52 위 (그림을 재서)
const MY_TOSS_START_LIFT = 20;
const MY_TOSS_RISE = 0.612;

// 올린 공을 그릴 높이 (그리기 전용)
function tossDrawZ(mine: boolean, z: number): number {
  'worklet';
  if (!mine) return (AI_TOSS_START_LIFT + (z - TOSS_HAND) * AI_TOSS_RISE) / HEIGHT_LIFT;
  return (MY_TOSS_START_LIFT + (z - TOSS_HAND) * MY_TOSS_RISE) / HEIGHT_LIFT;
}

const MARK_TIME = 0.9;

function fillShadow(ctx: DrawContext, x: number, y: number, width: number, height: number, alpha: number): void {
  'worklet';
  ctx.paint.setColor(Skia.Color('#000000'));
  ctx.paint.setAlphaf(alpha);
  ctx.canvas.drawOval(Skia.XYWHRect(x - width / 2, y - height / 2, width, height), ctx.paint);
  ctx.paint.setAlphaf(1);
}

function drawBallAt(ctx: DrawContext, x: number, y: number, z: number): void {
  'worklet';
  const shrink = Math.max(0.3, 0.45 - z / 400);
  fillShadow(ctx, x, y, 11, 6, shrink);
  const radius = BALL_RADIUS + z / 45;
  fillCircle(ctx, { x, y: y - z * HEIGHT_LIFT, radius: radius + 1 }, BALL_EDGE);
  fillCircle(ctx, { x, y: y - z * HEIGHT_LIFT, radius }, BALL_COLOR);
}

// 공과 그림자. 서브 전에는 서버 손에, 올리는 중에는 머리 위로
export function drawBall(ctx: DrawContext, world: TennisWorld, meHoldsBall = false, aiHoldsBall = false): void {
  'worklet';
  if (world.phase === 'serve') {
    const server = world.server === 'me' ? world.me : world.ai;
    // 공을 들고 기다릴 때는 그림(공 들고 준비)에 공이 있어서 그리지 않는다
    if (world.toss < 0 && (world.server === 'me' ? meHoldsBall : aiHoldsBall)) return;
    const forward = world.server === 'me' ? -1 : 1;
    // 올린 공은 더 높이 보이게: 딱 맞는 자리가 머리 위 라켓 끝에 오도록 (그림자는 발밑 그대로)
    const z = tossDrawZ(world.server === 'me', world.toss >= 0 ? tossHeight(world.toss) : 16);
    const x = tossX(world);
    const y = server.y + forward * 4;
    // 내 서브: 공이 이 동그라미를 지날 때 누르면 딱 맞는다 (가까워지면 밝게)
    if (world.server === 'me' && world.toss >= 0) {
      const sweetZ = tossHeight(SERVE_SWEET_TIME);
      const near = Math.max(0, 1 - Math.abs(world.toss - SERVE_SWEET_TIME) / 0.25);
      strokeCircle(ctx, { x: world.me.x + MY_RACKET_X, y: y - tossDrawZ(true, sweetZ) * HEIGHT_LIFT, radius: 11 }, near > 0.6 ? '#e3f24a' : '#ffffff', 2.5, 0.45 + near * 0.55);
    }
    drawBallAt(ctx, x, y, z);
    return;
  }
  const ball = world.ball;
  if (!ball.visible) return;
  drawBallAt(ctx, ball.x, ball.y, ball.z);
}

// 공이 처음 튄 자리 고리 (아웃이면 빨강): 잠깐 보였다 사라진다
export function drawMark(ctx: DrawContext, world: TennisWorld): void {
  'worklet';
  const mark = world.mark;
  if (!mark || mark.age > MARK_TIME) return;
  const fade = 1 - mark.age / MARK_TIME;
  strokeCircle(ctx, { x: mark.x, y: mark.y, radius: 6 + mark.age * 10 }, mark.out ? '#ff4d4f' : '#ffffff', 2.5, fade);
}

export { fillShadow };
