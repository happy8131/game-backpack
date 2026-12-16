import { fillCircle, fillPolygon, type DrawContext } from '../../action/drawing';
import type { Boss } from '../world';
import { flashed } from './draw-shared';
import { FORTRESS_GUN_OFFSET } from './fortress';
import { drawFortressHull, type FortressPalette } from './fortress-draw';
import { drawLaserBeams } from './laser-draw';

// 최종 요새 강화판 그리기: 8스테이지 요새와 같은 선체를 검보라·금색으로, 위에 금색 왕관 뿔,
// 양쪽 포대에 분홍 수정(4단계에 빛나며 레이저 발사구가 됨)

const PALETTE: FortressPalette = { body: '#3b1f4f', dark: '#1c0f27', trim: '#ffcf4a' };
const CROWN = '#ffcf4a';
const CRYSTAL = '#b04a93';
const CRYSTAL_LIT = '#ff5fd2';

export function drawCitadel(ctx: DrawContext, boss: Boss, flash: boolean): void {
  'worklet';
  drawLaserBeams(ctx, boss);
  const { x, y } = boss;
  // 왕관 뿔 다섯 개 (가운데가 가장 높다)
  const crown = flashed(flash, CROWN);
  for (const [dx, height] of [[-36, 14], [-18, 20], [0, 28], [18, 20], [36, 14]] as const) {
    fillPolygon(ctx, [[x + dx - 7, y - 36], [x + dx + 7, y - 36], [x + dx, y - 36 - height]], crown);
  }
  drawFortressHull(ctx, boss, flash, PALETTE);
  // 포대의 수정: 4단계에서는 숨쉬듯 밝게 빛난다
  const lit = boss.stage >= 4;
  const glow = lit ? 5 + Math.sin(boss.age * 8) * 2 : 4;
  for (const side of [-1, 1]) {
    const gunX = x + side * FORTRESS_GUN_OFFSET;
    fillCircle(ctx, { x: gunX, y: y - 2, radius: glow + 3 }, flashed(flash, lit ? CRYSTAL_LIT : CRYSTAL));
  }
}
