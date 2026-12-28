import { fillCircle, fillPolygon, strokeLine, type DrawContext } from '../action/drawing';
import { THORN_RADIUS } from './thorns';
import type { JungleWorld } from './world';

// 눈 산 월드 장치 그리기 (코드 그림, 19-3c4): 가시 덩굴 공, 굴러오는 큰 눈덩이

const THORN_BODY = '#4f6b2f';
const THORN_DARK = '#34481e';
const THORN_SPIKE = '#c9d98a';

export function drawThorns(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const left = world.cameraX - 40;
  const right = world.cameraX + 460;
  for (let i = 0; i < world.thorns.length; i++) {
    const thorn = world.thorns[i];
    if (!thorn.active || thorn.x < left || thorn.x > right) continue;
    const r = THORN_RADIUS;
    // 가시 8개
    for (let k = 0; k < 8; k++) {
      const a = thorn.angle + (k * Math.PI) / 4;
      const c = Math.cos(a);
      const s = Math.sin(a);
      fillPolygon(
        ctx,
        [
          [thorn.x + c * (r + 6), thorn.y + s * (r + 6)],
          [thorn.x + Math.cos(a + 0.35) * (r - 2), thorn.y + Math.sin(a + 0.35) * (r - 2)],
          [thorn.x + Math.cos(a - 0.35) * (r - 2), thorn.y + Math.sin(a - 0.35) * (r - 2)],
        ],
        THORN_SPIKE
      );
    }
    fillCircle(ctx, { x: thorn.x, y: thorn.y, radius: r }, THORN_BODY);
    // 감긴 덩굴 줄무늬
    strokeLine(ctx, { x: thorn.x - r * 0.8, y: thorn.y - r * 0.3 }, { x: thorn.x + r * 0.7, y: thorn.y + r * 0.5 }, THORN_DARK, 2.5);
    strokeLine(ctx, { x: thorn.x - r * 0.5, y: thorn.y + r * 0.7 }, { x: thorn.x + r * 0.6, y: thorn.y - r * 0.6 }, THORN_DARK, 2.5);
  }
}

export function drawSnowballs(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.snowballs.length; i++) {
    const ball = world.snowballs[i];
    if (ball.state !== 'rolling') continue;
    const cy = ball.y - ball.r;
    fillCircle(ctx, { x: ball.x + 2, y: ball.y - 1, radius: ball.r * 0.9 }, 'rgba(60, 80, 110, 0.18)');
    fillCircle(ctx, { x: ball.x, y: cy, radius: ball.r }, '#f4f9ff');
    // 굴러가는 게 보이게 도는 무늬
    for (let k = 0; k < 3; k++) {
      const a = ball.angle + (k * 2 * Math.PI) / 3;
      fillCircle(ctx, { x: ball.x + Math.cos(a) * ball.r * 0.55, y: cy + Math.sin(a) * ball.r * 0.55, radius: ball.r * 0.18 }, '#d6e6f5');
    }
    fillCircle(ctx, { x: ball.x - ball.r * 0.35, y: cy - ball.r * 0.4, radius: ball.r * 0.22 }, '#ffffff');
  }
}
