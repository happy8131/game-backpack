import type { SkImage } from '@shopify/react-native-skia';

import { fillCircle, type DrawContext } from '../../action/drawing';
import type { Boss } from '../world';
import { coreColor, drawBossSprite, drawSpikes, flashed } from './draw-shared';

// 회전형 그리기: 초록 원반과 둘레를 도는 가시 (그림이면 그림이 천천히 돈다)

const SPRITE_TURN_SPEED = 0.9;

const BODY = '#30a46c';
const DARK = '#1d6b45';

export function drawSpinner(ctx: DrawContext, boss: Boss, flash: boolean, image: SkImage | null): void {
  'worklet';
  if (image) {
    drawBossSprite(ctx, boss, image, flash, { rotation: boss.age * SPRITE_TURN_SPEED });
    return;
  }
  const { x, y } = boss;
  const dark = flashed(flash, DARK);
  drawSpikes(ctx, boss, 8, 28, 50, dark);
  fillCircle(ctx, { x, y, radius: 34 }, flashed(flash, BODY));
  fillCircle(ctx, { x, y, radius: 22 }, dark);
  fillCircle(ctx, { x, y, radius: 12 }, coreColor(boss));
}
