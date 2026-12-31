import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { drawStanding } from './dots';
import { BOX_SIZE } from './physics';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 동물 상자 (코드 그림, 19-3d에서 그림으로 바꿈): 나무 상자에 무엇이 들었는지 표시
export function drawBoxes(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const s = BOX_SIZE;
  for (let i = 0; i < world.boxes.length; i++) {
    const box = world.boxes[i];
    if (box.broken) continue;
    if (box.kind === 'boar' || box.kind === 'kangaroo' || box.kind === 'peacock') {
      drawStanding(ctx, sprites[`crate-${box.kind}`], box.x, box.y + 0.5);
      continue;
    }
    // 반딧불 상자 (동굴)
    const left = box.x - s / 2;
    const top = box.y - s;
    fillBox(ctx, { x: left, y: top, width: s, height: s }, '#a8692f', 3);
    fillBox(ctx, { x: left + 2, y: top + 2, width: s - 4, height: s - 4 }, '#c98c4a', 2);
    fillBox(ctx, { x: left + 2, y: top + s / 2 - 2, width: s - 4, height: 4 }, '#8a5526');
    const cx = left + s / 2;
    const cy = top + s / 2;
    fillCircle(ctx, { x: cx, y: cy, radius: 7 }, '#fff59d');
    fillCircle(ctx, { x: cx, y: cy, radius: 3.5 }, '#ffee58');
  }
}
