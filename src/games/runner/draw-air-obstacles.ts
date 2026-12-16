import type { Box } from '../action/collision';
import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';

// 공중 장애물 그리기: 날아오는 새(높게·낮게 같은 모양), 매달린 가로대

const COLORS = {
  bird: '#4a3b8f',
  birdWing: '#6b5bd2',
  birdBeak: '#f5a524',
  birdEye: '#ffffff',
  birdHit: '#b8aee8',
  rope: '#6b4a2b',
  bar: '#f76b15',
  barStripe: '#1f1f1f',
  barHit: '#fbb58a',
};

// 새: 왼쪽(달리는 사람 쪽)을 보고 날개를 퍼덕인다
export function drawBird(ctx: DrawContext, box: Box, hit: boolean, time: number): void {
  'worklet';
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2 + 2;
  const flap = Math.sin(time * 18);
  // 날개 (위아래로 퍼덕임)
  const wingY = cy - 2 - flap * 10;
  fillPolygon(ctx, [[cx - 4, cy - 2], [cx + 10, wingY], [cx + 12, cy]], hit ? COLORS.birdHit : COLORS.birdWing);
  // 몸통과 꼬리
  fillCircle(ctx, { x: cx, y: cy, radius: 8 }, hit ? COLORS.birdHit : COLORS.bird);
  fillPolygon(ctx, [[cx + 6, cy - 2], [cx + 17, cy - 6], [cx + 15, cy + 4]], hit ? COLORS.birdHit : COLORS.bird);
  // 머리, 부리, 눈
  fillCircle(ctx, { x: cx - 8, y: cy - 4, radius: 5 }, hit ? COLORS.birdHit : COLORS.bird);
  fillPolygon(ctx, [[cx - 12, cy - 6], [cx - 19, cy - 3], [cx - 12, cy - 1]], COLORS.birdBeak);
  fillCircle(ctx, { x: cx - 9, y: cy - 5, radius: 1.6 }, COLORS.birdEye);
}

// 매달린 가로대: 위에서 줄 두 가닥으로 매단 주황·검정 줄무늬 막대 (숙여야 지나감)
export function drawBar(ctx: DrawContext, box: Box, hit: boolean): void {
  'worklet';
  const beamHeight = 16;
  const beamTop = box.y + box.height - beamHeight;
  fillBox(ctx, { x: box.x + 6, y: box.y, width: 3, height: beamTop - box.y }, COLORS.rope);
  fillBox(ctx, { x: box.x + box.width - 9, y: box.y, width: 3, height: beamTop - box.y }, COLORS.rope);
  fillBox(ctx, { x: box.x, y: beamTop, width: box.width, height: beamHeight }, hit ? COLORS.barHit : COLORS.bar, 3);
  for (let x = box.x + 4; x < box.x + box.width - 6; x += 14) {
    fillBox(ctx, { x, y: beamTop + 3, width: 6, height: beamHeight - 6 }, COLORS.barStripe);
  }
}
