import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { BOX_SIZE } from './physics';
import type { JungleWorld } from './world';

// 🐾 짝 상자 (가운데 cx, cy, 한 변 size): 코코넛처럼 들고 던지는 상자
export function drawPartnerCrate(ctx: DrawContext, cx: number, cy: number, size: number): void {
  'worklet';
  const left = cx - size / 2;
  const top = cy - size / 2;
  fillBox(ctx, { x: left, y: top, width: size, height: size }, '#a8692f', 3);
  fillBox(ctx, { x: left + 2, y: top + 2, width: size - 4, height: size - 4 }, '#c98c4a', 2);
  fillBox(ctx, { x: left + 2, y: cy - 2, width: size - 4, height: 4 }, '#8a5526');
  // 발바닥 무늬
  fillCircle(ctx, { x: cx, y: cy + 2, radius: size * 0.2 }, '#fff3d6');
  fillCircle(ctx, { x: cx - size * 0.2, y: cy - size * 0.15, radius: size * 0.08 }, '#fff3d6');
  fillCircle(ctx, { x: cx, y: cy - size * 0.24, radius: size * 0.08 }, '#fff3d6');
  fillCircle(ctx, { x: cx + size * 0.2, y: cy - size * 0.15, radius: size * 0.08 }, '#fff3d6');
}

// 동물 상자 (코드 그림, 19-3d에서 그림으로 바꿈): 나무 상자에 무엇이 들었는지 표시
export function drawBoxes(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const s = BOX_SIZE;
  for (let i = 0; i < world.boxes.length; i++) {
    const box = world.boxes[i];
    if (box.broken) continue;
    const left = box.x - s / 2;
    const top = box.y - s;
    fillBox(ctx, { x: left, y: top, width: s, height: s }, '#a8692f', 3);
    fillBox(ctx, { x: left + 2, y: top + 2, width: s - 4, height: s - 4 }, '#c98c4a', 2);
    fillBox(ctx, { x: left + 2, y: top + s / 2 - 2, width: s - 4, height: 4 }, '#8a5526');
    const cx = left + s / 2;
    const cy = top + s / 2;
    if (box.kind === 'boar') {
      // 멧돼지 코
      fillCircle(ctx, { x: cx, y: cy, radius: 7 }, '#e8a28e');
      fillCircle(ctx, { x: cx - 2.5, y: cy, radius: 1.6 }, '#6b3a2a');
      fillCircle(ctx, { x: cx + 2.5, y: cy, radius: 1.6 }, '#6b3a2a');
    } else if (box.kind === 'firefly') {
      // 반딧불
      fillCircle(ctx, { x: cx, y: cy, radius: 7 }, '#fff59d');
      fillCircle(ctx, { x: cx, y: cy, radius: 3.5 }, '#ffee58');
    } else {
      // 캥거루 귀
      fillBox(ctx, { x: cx - 6, y: cy - 8, width: 4, height: 12 }, '#f0d2a8', 2);
      fillBox(ctx, { x: cx + 2, y: cy - 8, width: 4, height: 12 }, '#f0d2a8', 2);
      fillCircle(ctx, { x: cx, y: cy + 5, radius: 5 }, '#f0d2a8');
    }
  }
}
