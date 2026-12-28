import { FillType, Skia } from '@shopify/react-native-skia';

import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { BOULDER_RADIUS } from './boulders';
import { DRAW_BLEED, FALL_LIMIT, JUNGLE_WORLD_SIZE } from './physics';
import type { JungleWorld } from './world';

// 동굴 월드 그리기 (코드 그림, 19-3c2): 굴러가는 바위, 수레, 반딧불 친구, 어두운 판 덮개

export function drawBoulders(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const r = BOULDER_RADIUS;
  for (let i = 0; i < world.boulders.length; i++) {
    const boulder = world.boulders[i];
    if (boulder.state === 'gone') continue;
    const cx = boulder.x;
    const cy = boulder.y - r;
    fillCircle(ctx, { x: cx, y: cy, radius: r }, '#8d8476');
    fillCircle(ctx, { x: cx - 5, y: cy - 6, radius: r * 0.55 }, '#a39a8b');
    // 도는 무늬
    for (let k = 0; k < 3; k++) {
      const a = boulder.angle + (k * Math.PI * 2) / 3;
      fillCircle(ctx, { x: cx + Math.cos(a) * r * 0.55, y: cy + Math.sin(a) * r * 0.55, radius: 3.5 }, '#5f574c');
    }
  }
}

// 수레 판: 주인공이 탄 광산 수레 (주인공 다음에 그려 몸 아래를 가린다)
export function drawCart(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  if (!world.level.cart || world.player.mode !== 'normal') return;
  const x = world.player.x;
  const y = world.player.y;
  fillBox(ctx, { x: x - 18, y: y - 20, width: 36, height: 16 }, '#6b6f7a', 3);
  fillBox(ctx, { x: x - 18, y: y - 20, width: 36, height: 4 }, '#8b909c', 2);
  fillBox(ctx, { x: x - 12, y: y - 14, width: 24, height: 2 }, '#4f535c');
  const spin = world.player.walkCycle * 0.2;
  for (const wx of [x - 10, x + 10]) {
    fillCircle(ctx, { x: wx, y: y - 4, radius: 4.5 }, '#2f3238');
    fillCircle(ctx, { x: wx + Math.cos(spin) * 2, y: y - 4 + Math.sin(spin) * 2, radius: 1.2 }, '#9a9aa6');
  }
}

// 반딧불 친구: 주인공 머리 위를 맴돈다
export function drawFirefly(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  if (!world.firefly) return;
  const t = world.time;
  const x = world.player.x + Math.cos(t * 3) * 18;
  const y = world.player.y - 46 + Math.sin(t * 5) * 6;
  ctx.paint.setAlphaf(0.35);
  fillCircle(ctx, { x, y, radius: 9 + Math.sin(t * 10) * 1.5 }, '#fff59d');
  ctx.paint.setAlphaf(1);
  fillCircle(ctx, { x, y, radius: 3.5 }, '#ffee58');
  fillCircle(ctx, { x: x - 3, y: y - 3, radius: 2.5 }, '#d7e3ea');
}

// 밝은 동그라미 반지름: 보통 / 반딧불 친구가 있을 때
export const DARK_LIGHT_RADIUS = 78;
export const DARK_LIGHT_RADIUS_FIREFLY = 150;

// 어두운 판 덮개 (화면 기준): 주인공 둘레 동그라미만 밝고, 가장자리는 조금 흐리게
export function drawDarkness(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  if (!world.level.dark) return;
  const target = world.firefly ? DARK_LIGHT_RADIUS_FIREFLY : DARK_LIGHT_RADIUS;
  const r = target + Math.sin(world.time * 4) * 3;
  const cx = world.player.x - world.cameraX;
  // 구덩이로 떨어질 때 빛이 화면 밖까지 따라 내려가 온통 깜깜해지지 않게
  const cy = Math.min(world.player.y, FALL_LIMIT + 60) - 24;
  const bleed = DRAW_BLEED;
  const all = Skia.XYWHRect(-bleed, -bleed, JUNGLE_WORLD_SIZE.width + bleed * 2, JUNGLE_WORLD_SIZE.height + bleed * 2);
  const outer = Skia.PathBuilder.Make().addRect(all).addCircle(cx, cy, r + 22).setFillType(FillType.EvenOdd).detach();
  const ring = Skia.PathBuilder.Make().addCircle(cx, cy, r + 22).addCircle(cx, cy, r).setFillType(FillType.EvenOdd).detach();
  ctx.paint.setColor(Skia.Color('#07060c'));
  ctx.paint.setAlphaf(0.93);
  ctx.canvas.drawPath(outer, ctx.paint);
  ctx.paint.setAlphaf(0.55);
  ctx.canvas.drawPath(ring, ctx.paint);
  ctx.paint.setAlphaf(1);
}
