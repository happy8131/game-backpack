import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../../action/drawing';
import type { Boss } from '../world';
import { coreColor, drawBossSprite, flashed } from './draw-shared';
import { TWIN_GUN_OFFSET } from './twin';

// 쌍포형 그리기: 남색 전함과 양쪽 포대

const BODY = '#3e4a9a';
const DARK = '#232b66';

export function drawTwin(ctx: DrawContext, boss: Boss, flash: boolean, image: SkImage | null): void {
  'worklet';
  if (image) {
    drawBossSprite(ctx, boss, image, flash);
    return;
  }
  const { x, y } = boss;
  const dark = flashed(flash, DARK);
  for (const side of [-1, 1]) {
    const gunX = x + side * TWIN_GUN_OFFSET;
    fillBox(ctx, { x: gunX - 5, y: y + 10, width: 10, height: 24 }, dark, 3);
    fillBox(ctx, { x: gunX - 17, y: y - 18, width: 34, height: 34 }, dark, 10);
  }
  fillBox(ctx, { x: x - 34, y: y - 26, width: 68, height: 44 }, flashed(flash, BODY), 14);
  fillPolygon(ctx, [[x - 14, y + 16], [x + 14, y + 16], [x, y + 30]], dark);
  fillCircle(ctx, { x, y: y - 4, radius: 10 }, coreColor(boss));
}
