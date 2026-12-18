import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../../action/drawing';
import type { Boss } from '../world';
import { coreColor, drawBossSprite, flashed } from './draw-shared';

// 대포형 그리기: 회색 전함, 양쪽 날개, 아래 포신

const BODY = '#5b6475';
const DARK = '#363c48';

export function drawCannon(ctx: DrawContext, boss: Boss, flash: boolean, image: SkImage | null): void {
  'worklet';
  if (image) {
    drawBossSprite(ctx, boss, image, flash);
    return;
  }
  const { x, y } = boss;
  const body = flashed(flash, BODY);
  const dark = flashed(flash, DARK);
  fillPolygon(ctx, [[x - 62, y - 6], [x - 30, y - 22], [x - 30, y + 18]], dark);
  fillPolygon(ctx, [[x + 62, y - 6], [x + 30, y - 22], [x + 30, y + 18]], dark);
  fillBox(ctx, { x: x - 10, y: y + 14, width: 20, height: 22 }, dark, 4);
  fillBox(ctx, { x: x - 38, y: y - 28, width: 76, height: 48 }, body, 12);
  fillCircle(ctx, { x, y: y - 4, radius: 11 }, coreColor(boss));
}
