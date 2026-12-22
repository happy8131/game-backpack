import type { DrawContext } from '../action/drawing';
import { drawBall, drawMark } from './draw-ball';
import { drawCourt, drawNet } from './draw-court';
import { drawPlayer } from './draw-players';
import { drawUmpire } from './draw-umpire';
import { COURT } from './physics';
import type { TennisSprites } from './sprites';
import type { TennisWorld } from './world';

// 테니스 한 장면: 코트 → 튄 자리 → 상대 → (공이 네트 위쪽이면 공) → 네트 → 나 → (공이 아래쪽이면 공)
export function drawTennisWorld(ctx: DrawContext, world: TennisWorld, sprites: TennisSprites): void {
  'worklet';
  drawCourt(ctx, sprites);
  drawMark(ctx, world);
  // '공 들고 준비' 그림이 있으면 그 그림의 공을 쓴다
  const holds = sprites['player-me-serve-ready'] !== null;
  const aiHolds = sprites['player-ai-serve-ready'] !== null;
  const ballFar = world.phase === 'serve' ? world.server === 'ai' : world.ball.y < COURT.netY;
  drawPlayer(ctx, world, 'ai', sprites);
  if (ballFar) drawBall(ctx, world, holds, aiHolds);
  drawNet(ctx);
  drawUmpire(ctx, sprites);
  drawPlayer(ctx, world, 'me', sprites);
  if (!ballFar) drawBall(ctx, world, holds, aiHolds);
}
