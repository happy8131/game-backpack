import type { DrawContext } from '../action/drawing';
import { drawBall, drawMark } from './draw-ball';
import { drawCourt, drawNet } from './draw-court';
import { drawPlayer } from './draw-players';
import { COURT } from './physics';
import type { TennisWorld } from './world';

// 테니스 한 장면: 코트 → 튄 자리 → 상대 → (공이 네트 위쪽이면 공) → 네트 → 나 → (공이 아래쪽이면 공)
export function drawTennisWorld(ctx: DrawContext, world: TennisWorld): void {
  'worklet';
  drawCourt(ctx);
  drawMark(ctx, world);
  const ballFar = world.phase === 'serve' ? world.server === 'ai' : world.ball.y < COURT.netY;
  drawPlayer(ctx, world.ai, 'ai');
  if (ballFar) drawBall(ctx, world);
  drawNet(ctx);
  drawPlayer(ctx, world.me, 'me');
  if (!ballFar) drawBall(ctx, world);
}
