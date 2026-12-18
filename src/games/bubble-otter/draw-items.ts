import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { drawItemSprite, drawJetSprite } from './draw-sprites';
import type { Item } from './items';
import { ITEM_BLINK_SECONDS, ITEM_LIFE_SECONDS, ITEM_SIZE, JET_HEIGHT, JET_LENGTH } from './physics';
import type { Jet } from './jet-fire';
import type { BubbleSprites } from './sprites';

// 아이템과 물대포 줄기 그리기 (worklet). 아이템은 간식보다 크게 그리고 둘레에 반짝이는 별을 둘러
// 간식과 구분한다 (2026-12-18: 방울 테두리를 빼고 크게). 사라지기 직전에는 깜빡인다
const SPARKLE = '#fff27a';
const HEART = '#ff4d6d';
const HEART_DARK = '#c9184a';
const HEART_SHINE = '#ffc2cf';
const CANNON = '#2f8fd8';
const CANNON_DARK = '#1c5f99';
const CANNON_TANK = '#ffd43b';
const WATER = '#7fd3ff';
const WATER_LIGHT = '#d6f3ff';

// 큰 하트: 진한 테두리 위에 하트, 반짝이는 점
function drawHeartItem(ctx: DrawContext, x: number, cy: number): void {
  'worklet';
  for (const [color, grow] of [
    [HEART_DARK, 1.5],
    [HEART, 0],
  ] as const) {
    fillCircle(ctx, { x: x - 5.5, y: cy - 4, radius: 7 + grow }, color);
    fillCircle(ctx, { x: x + 5.5, y: cy - 4, radius: 7 + grow }, color);
    fillPolygon(
      ctx,
      [
        [x - 12.5 - grow, cy - 1.5],
        [x + 12.5 + grow, cy - 1.5],
        [x, cy + 12 + grow * 1.5],
      ],
      color
    );
  }
  fillCircle(ctx, { x: x - 6, y: cy - 6, radius: 2.5 }, HEART_SHINE);
}

// 큰 물총: 파란 몸통과 긴 총구, 노란 물통, 손잡이, 총구 앞 물방울 두 개
function drawCannonItem(ctx: DrawContext, x: number, cy: number): void {
  'worklet';
  fillBox(ctx, { x: x - 12, y: cy - 6, width: 19, height: 11 }, CANNON_DARK, 5);
  fillBox(ctx, { x: x - 11, y: cy - 5, width: 17, height: 9 }, CANNON, 4);
  fillBox(ctx, { x: x + 5, y: cy - 3, width: 8, height: 5 }, CANNON_DARK, 2);
  fillBox(ctx, { x: x - 9, y: cy + 3, width: 6, height: 10 }, CANNON_DARK, 2);
  fillBox(ctx, { x: x - 6, y: cy - 12, width: 9, height: 7 }, CANNON_TANK, 3);
  fillBox(ctx, { x: x - 4, y: cy - 11, width: 3, height: 3 }, '#fff3bf', 1);
  fillCircle(ctx, { x: x + 16, y: cy - 1, radius: 2.6 }, WATER);
  fillCircle(ctx, { x: x + 19, y: cy + 4, radius: 1.8 }, WATER);
}

// 둘레를 도는 작은 반짝이 별 세 개
function drawSparkles(ctx: DrawContext, x: number, cy: number, time: number): void {
  'worklet';
  const radius = ITEM_SIZE / 2 + 5;
  for (let index = 0; index < 3; index += 1) {
    const angle = time * 2 + (index * Math.PI * 2) / 3;
    const sx = x + Math.cos(angle) * radius;
    const sy = cy + Math.sin(angle) * radius;
    const size = 2.5 + Math.sin(time * 8 + index * 2) * 1.2;
    fillPolygon(
      ctx,
      [
        [sx, sy - size * 1.6],
        [sx + size * 0.5, sy],
        [sx, sy + size * 1.6],
        [sx - size * 0.5, sy],
      ],
      SPARKLE
    );
    fillPolygon(
      ctx,
      [
        [sx - size * 1.6, sy],
        [sx, sy - size * 0.5],
        [sx + size * 1.6, sy],
        [sx, sy + size * 0.5],
      ],
      SPARKLE
    );
  }
}

export function drawItems(ctx: DrawContext, items: readonly Item[], time: number, sprites: BubbleSprites): void {
  'worklet';
  for (const item of items) {
    const left = ITEM_LIFE_SECONDS - item.age;
    if (left < ITEM_BLINK_SECONDS && Math.sin(item.age * 22) > 0.2) continue;
    const bob = item.grounded ? Math.sin(time * 4 + item.x) * 2 : 0;
    const cy = item.y - ITEM_SIZE / 2 + bob;
    const image = item.kind === 'heart' ? sprites['item-heart'] : sprites['item-cannon'];
    if (image) {
      drawItemSprite(ctx, image, item.x, cy);
      continue;
    }
    drawSparkles(ctx, item.x, cy, time);
    if (item.kind === 'heart') drawHeartItem(ctx, item.x, cy);
    else drawCannonItem(ctx, item.x, cy);
  }
}

export function drawJets(ctx: DrawContext, jets: readonly Jet[], image: SkImage | null): void {
  'worklet';
  for (const jet of jets) {
    const dir = Math.sign(jet.vx) || 1;
    if (image) {
      drawJetSprite(ctx, image, jet.x, jet.y, dir);
      continue;
    }
    fillBox(ctx, { x: jet.x - JET_LENGTH / 2, y: jet.y - JET_HEIGHT / 2, width: JET_LENGTH, height: JET_HEIGHT }, WATER, JET_HEIGHT / 2);
    fillBox(ctx, { x: jet.x - JET_LENGTH / 2 + 3, y: jet.y - 1.5, width: JET_LENGTH - 6, height: 3 }, WATER_LIGHT, 1.5);
    // 뒤에 흩어지는 물방울
    fillCircle(ctx, { x: jet.x - dir * (JET_LENGTH / 2 + 5), y: jet.y - 2, radius: 2.2 }, WATER);
    fillCircle(ctx, { x: jet.x - dir * (JET_LENGTH / 2 + 11), y: jet.y + 2, radius: 1.6 }, WATER);
  }
}
