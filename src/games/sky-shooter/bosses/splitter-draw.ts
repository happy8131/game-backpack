import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, strokeLine, type DrawContext } from '../../action/drawing';
import type { Boss, BossPart } from '../world';
import { bossSpriteRect, coreColor, drawBossSprite, flashed } from './draw-shared';
import { SPLITTER_LOBE_OFFSET, splitterIsSplit } from './splitter';

// 분열형 그리기: 청록·주황 두 덩어리가 붙은 세포. 체력이 줄수록 가운데 금이 벌어지고 빛이 새어 나온다.
// 갈라진 뒤에는 조각마다 따로 그린다 (맞으면 그 조각만 하얗게)

const COLORS = {
  membrane: '#1b2a33',
  left: '#2bb5a0',
  leftDark: '#16695c',
  right: '#f08a24',
  rightDark: '#8f4a0c',
  seam: '#fff4c2',
  seamGlow: 'rgba(255, 240, 180, 0.45)',
};

function lobeColors(index: number): { body: string; dark: string } {
  'worklet';
  return index === 0 ? { body: COLORS.left, dark: COLORS.leftDark } : { body: COLORS.right, dark: COLORS.rightDark };
}

// 덩어리 하나: 막 → 몸 → 핵 → 가운데 불빛
function drawLobe(ctx: DrawContext, boss: Boss, x: number, y: number, radius: number, index: number, flash: boolean): void {
  'worklet';
  const { body, dark } = lobeColors(index);
  // 숨쉬듯 조금씩 부푼다
  const breath = Math.sin(boss.age * 3 + index * 1.4) * 1.5;
  fillCircle(ctx, { x, y, radius: radius + 5 + breath }, COLORS.membrane);
  fillCircle(ctx, { x, y, radius: radius + breath }, flashed(flash, body));
  fillCircle(ctx, { x: x + (index === 0 ? -4 : 4), y: y - 2, radius: radius * 0.42 }, flashed(flash, dark));
  fillCircle(ctx, { x: x + (index === 0 ? -4 : 4), y: y - 2, radius: radius * 0.2 }, coreColor(boss));
}

// 가운데 금: 체력이 절반에 가까울수록 굵어지고 지그재그가 벌어지며, 거의 다 되면 깜빡인다
function drawSeam(ctx: DrawContext, boss: Boss): void {
  'worklet';
  const crack = Math.max(0, Math.min(1, (1 - boss.hp / boss.maxHp) * 2));
  const { x, y } = boss;
  if (crack > 0.5 && Math.floor(boss.age * 12) % 2 === 0) {
    fillBox(ctx, { x: x - 4 - crack * 6, y: y - 36, width: 8 + crack * 12, height: 72 }, COLORS.seamGlow, 4);
  }
  const segments = 6;
  const zig = 2 + crack * 6;
  for (let i = 0; i < segments; i++) {
    const y1 = y - 36 + (72 / segments) * i;
    const y2 = y1 + 72 / segments;
    const x1 = x + (i % 2 === 0 ? -zig : zig);
    const x2 = x + (i % 2 === 0 ? zig : -zig);
    strokeLine(ctx, { x: x1, y: y1 }, { x: x2, y: y2 }, COLORS.seam, 1.5 + crack * 3);
  }
}

function drawHalf(ctx: DrawContext, boss: Boss, part: BossPart, index: number): void {
  'worklet';
  if (part.hp <= 0) return;
  drawLobe(ctx, boss, part.x, part.y, 27, index, part.flash > 0);
}

// 그림 분열형: 붙어 있을 때는 그림 전체와 가운데 금, 갈라지면 그림의 왼쪽·오른쪽 절반을 각 조각 자리에
function drawSplitterSprite(ctx: DrawContext, boss: Boss, flash: boolean, image: SkImage): void {
  'worklet';
  if (!splitterIsSplit(boss)) {
    drawBossSprite(ctx, boss, image, flash);
    drawSeam(ctx, boss);
    return;
  }
  const whole = bossSpriteRect(boss, image);
  const halfWidth = image.width() / 2;
  for (let i = 0; i < boss.parts.length; i++) {
    const part = boss.parts[i];
    if (part.hp <= 0) continue;
    const source = { x: i === 0 ? 0 : halfWidth, y: 0, width: halfWidth, height: image.height() };
    const at = { x: part.x, y: part.y + (whole.y - boss.y), width: whole.width / 2, height: whole.height };
    drawBossSprite(ctx, boss, image, part.flash > 0, { at, source });
  }
}

export function drawSplitter(ctx: DrawContext, boss: Boss, flash: boolean, image: SkImage | null): void {
  'worklet';
  if (image) {
    drawSplitterSprite(ctx, boss, flash, image);
    return;
  }
  if (splitterIsSplit(boss)) {
    for (let i = 0; i < boss.parts.length; i++) drawHalf(ctx, boss, boss.parts[i], i);
    return;
  }
  drawLobe(ctx, boss, boss.x - SPLITTER_LOBE_OFFSET, boss.y, 34, 0, flash);
  drawLobe(ctx, boss, boss.x + SPLITTER_LOBE_OFFSET, boss.y, 34, 1, flash);
  drawSeam(ctx, boss);
}
