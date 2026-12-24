import { fillCircle, type DrawContext } from '../action/drawing';
import { vineAngle } from './vines';
import type { JungleWorld } from './world';

// 덩굴 (코드 그림, 19-3d에서 그림으로 바꿈): 매달린 자리에서 흔들리는 방향으로 동그라미를 이어 그리고, 잎을 몇 장 단다
const BEAD_GAP = 5;

export function drawVines(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.vines.length; i++) {
    const vine = world.vines[i];
    const angle = vineAngle(vine, world.time);
    const dx = Math.sin(angle);
    const dy = Math.cos(angle);
    // 매달린 나뭇가지
    fillCircle(ctx, { x: vine.x, y: vine.y, radius: 6 }, '#5b3a1e');
    for (let d = 0; d <= vine.length; d += BEAD_GAP) {
      fillCircle(ctx, { x: vine.x + dx * d, y: vine.y + dy * d, radius: 2.4 }, '#3f7a2a');
    }
    for (let d = 20; d < vine.length; d += 28) {
      const side = (d / 28) % 2 < 1 ? 1 : -1;
      fillCircle(ctx, { x: vine.x + dx * d + dy * 5 * side, y: vine.y + dy * d - dx * 5 * side, radius: 3.5 }, '#6cbf3f');
    }
  }
}
