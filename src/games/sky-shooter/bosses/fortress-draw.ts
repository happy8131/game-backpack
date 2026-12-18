import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../../action/drawing';
import type { Boss } from '../world';
import { coreColor, drawBossSprite, drawSpikes, flashed } from './draw-shared';
import { FORTRESS_GUN_OFFSET } from './fortress';

// 요새 그리기: 넓은 날개, 양쪽 포대, 가운데 큰 핵. 3단계에서는 핵 둘레에 가시가 돈다

export type FortressPalette = { body: string; dark: string; trim: string };

// 8스테이지 요새: 붉은 전함과 금색 장식
const FORTRESS_PALETTE: FortressPalette = { body: '#8c2f39', dark: '#4a151b', trim: '#d4a73a' };

// 요새 선체 (최종 요새 강화판은 다른 색으로 같은 선체를 쓴다)
export function drawFortressHull(ctx: DrawContext, boss: Boss, flash: boolean, palette: FortressPalette): void {
  'worklet';
  const { x, y } = boss;
  const dark = flashed(flash, palette.dark);
  const trim = flashed(flash, palette.trim);
  fillPolygon(ctx, [[x - 86, y + 4], [x - 40, y - 34], [x - 40, y + 30]], dark);
  fillPolygon(ctx, [[x + 86, y + 4], [x + 40, y - 34], [x + 40, y + 30]], dark);
  for (const side of [-1, 1]) {
    const gunX = x + side * FORTRESS_GUN_OFFSET;
    fillBox(ctx, { x: gunX - 5, y: y + 6, width: 10, height: 30 }, dark, 3);
    fillCircle(ctx, { x: gunX, y: y - 2, radius: 15 }, trim);
  }
  fillBox(ctx, { x: x - 12, y: y + 22, width: 24, height: 24 }, dark, 4);
  fillBox(ctx, { x: x - 48, y: y - 40, width: 96, height: 70 }, flashed(flash, palette.body), 18);
  fillBox(ctx, { x: x - 48, y: y - 6, width: 96, height: 6 }, trim);
  if (boss.stage >= 3) drawSpikes(ctx, boss, 6, 18, 34, trim);
  fillCircle(ctx, { x, y: y - 4, radius: 16 }, coreColor(boss));
}

export function drawFortress(ctx: DrawContext, boss: Boss, flash: boolean, image: SkImage | null): void {
  'worklet';
  if (image) {
    drawBossSprite(ctx, boss, image, flash);
    return;
  }
  drawFortressHull(ctx, boss, flash, FORTRESS_PALETTE);
}
