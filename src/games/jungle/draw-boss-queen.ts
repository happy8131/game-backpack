import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { QUEEN_HEIGHT, QUEEN_WIDTH } from './boss-queen';
import type { JungleBoss } from './world';

// 말벌 여왕 그리기 (코드 그림, 19-3c4, 19-3d에서 그림으로): 노랑·검정 줄무늬 몸, 왕관, 퍼덕이는 날개, 뒤쪽 침

export function drawQueenBoss(ctx: DrawContext, boss: JungleBoss, time: number): void {
  'worklet';
  const x = boss.x;
  const y = boss.y;
  const f = boss.facing;
  const hurt = boss.state === 'hurt' && Math.floor(time * 16) % 2 === 0;
  const w = QUEEN_WIDTH;
  const h = QUEEN_HEIGHT;
  // 날개 (빠르게 퍼덕임)
  const flap = Math.sin(time * 40) * 6;
  ctx.paint.setAlphaf(0.75);
  fillCircle(ctx, { x: x - f * 6, y: y - h / 2 - 4 + flap, radius: 14 }, '#e8f6ff');
  fillCircle(ctx, { x: x - f * 18, y: y - h / 2 - 1 - flap, radius: 11 }, '#e8f6ff');
  ctx.paint.setAlphaf(1);
  // 몸통과 줄무늬
  const body = hurt ? '#ffffff' : '#ffc928';
  fillBox(ctx, { x: x - w / 2, y: y - h / 2, width: w, height: h }, body, h / 2);
  for (let k = 0; k < 3; k++) {
    fillBox(ctx, { x: x - f * (4 + k * 10) - 3, y: y - h / 2 + 2, width: 6, height: h - 4 }, '#2a1d0a', 3);
  }
  // 침
  fillPolygon(ctx, [[x - f * (w / 2 - 2), y - 5], [x - f * (w / 2 + 12), y], [x - f * (w / 2 - 2), y + 5]], '#2a1d0a');
  // 머리와 눈
  fillCircle(ctx, { x: x + f * (w / 2 - 6), y: y - 2, radius: 12 }, hurt ? '#ffffff' : '#3a2a10');
  fillCircle(ctx, { x: x + f * (w / 2 - 2), y: y - 5, radius: 4 }, '#e5484d');
  // 더듬이
  fillBox(ctx, { x: x + f * (w / 2 - 6) - 1, y: y - 22, width: 2, height: 10 }, '#3a2a10');
  // 왕관
  const cx = x + f * (w / 2 - 8);
  const top = y - 14;
  fillPolygon(ctx, [[cx - 9, top], [cx - 9, top - 9], [cx - 4, top - 4], [cx, top - 11], [cx + 4, top - 4], [cx + 9, top - 9], [cx + 9, top]], '#ffd23f');
}
