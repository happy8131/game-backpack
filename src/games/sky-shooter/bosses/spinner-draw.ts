import { fillCircle, type DrawContext } from '../../action/drawing';
import type { Boss } from '../world';
import { coreColor, drawSpikes, flashed } from './draw-shared';

// 회전형 그리기: 초록 원반과 둘레를 도는 가시

const BODY = '#30a46c';
const DARK = '#1d6b45';

export function drawSpinner(ctx: DrawContext, boss: Boss, flash: boolean): void {
  'worklet';
  const { x, y } = boss;
  const dark = flashed(flash, DARK);
  drawSpikes(ctx, boss, 8, 28, 50, dark);
  fillCircle(ctx, { x, y, radius: 34 }, flashed(flash, BODY));
  fillCircle(ctx, { x, y, radius: 22 }, dark);
  fillCircle(ctx, { x, y, radius: 12 }, coreColor(boss));
}
