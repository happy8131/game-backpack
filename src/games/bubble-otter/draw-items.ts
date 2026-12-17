import { fillBox, fillCircle, fillPolygon, strokeCircle, type DrawContext } from '../action/drawing';
import type { Item } from './items';
import { ITEM_BLINK_SECONDS, ITEM_LIFE_SECONDS, ITEM_SIZE, JET_HEIGHT, JET_LENGTH } from './physics';
import type { Jet } from './water-cannon';

// 아이템과 물대포 줄기 그리기 (worklet). 아이템은 반짝이는 테두리로 간식과 구분하고, 사라지기 직전에는 깜빡인다
const GLOW = '#fff6b0';
const HEART = '#ff4d6d';
const HEART_SHINE = '#ffc2cf';
const CANNON = '#2f8fd8';
const CANNON_DARK = '#1c5f99';
const WATER = '#7fd3ff';
const WATER_LIGHT = '#d6f3ff';

function drawHeartItem(ctx: DrawContext, x: number, cy: number): void {
  'worklet';
  fillCircle(ctx, { x: x - 3.5, y: cy - 2, radius: 4.5 }, HEART);
  fillCircle(ctx, { x: x + 3.5, y: cy - 2, radius: 4.5 }, HEART);
  fillPolygon(
    ctx,
    [
      [x - 8, cy - 0.5],
      [x + 8, cy - 0.5],
      [x, cy + 8],
    ],
    HEART
  );
  fillCircle(ctx, { x: x - 4, y: cy - 3.5, radius: 1.5 }, HEART_SHINE);
}

// 물대포: 파란 물총 모양 (몸통, 손잡이, 물방울)
function drawCannonItem(ctx: DrawContext, x: number, cy: number): void {
  'worklet';
  fillBox(ctx, { x: x - 7, y: cy - 4, width: 12, height: 7 }, CANNON, 3);
  fillBox(ctx, { x: x + 4, y: cy - 2.5, width: 5, height: 4 }, CANNON_DARK, 1);
  fillBox(ctx, { x: x - 6, y: cy + 2, width: 4, height: 6 }, CANNON_DARK, 1.5);
  fillCircle(ctx, { x: x - 2, y: cy - 6, radius: 2.5 }, WATER);
}

export function drawItems(ctx: DrawContext, items: readonly Item[], time: number): void {
  'worklet';
  for (const item of items) {
    const left = ITEM_LIFE_SECONDS - item.age;
    if (left < ITEM_BLINK_SECONDS && Math.sin(item.age * 22) > 0.2) continue;
    const bob = item.grounded ? Math.sin(time * 4 + item.x) * 1.5 : 0;
    const cy = item.y - ITEM_SIZE / 2 + bob;
    strokeCircle(ctx, { x: item.x, y: cy, radius: ITEM_SIZE / 2 + 2 + Math.sin(time * 6) }, GLOW, 2, 0.8);
    if (item.kind === 'heart') drawHeartItem(ctx, item.x, cy);
    else drawCannonItem(ctx, item.x, cy);
  }
}

export function drawJets(ctx: DrawContext, jets: readonly Jet[]): void {
  'worklet';
  for (const jet of jets) {
    const dir = Math.sign(jet.vx) || 1;
    fillBox(ctx, { x: jet.x - JET_LENGTH / 2, y: jet.y - JET_HEIGHT / 2, width: JET_LENGTH, height: JET_HEIGHT }, WATER, JET_HEIGHT / 2);
    fillBox(ctx, { x: jet.x - JET_LENGTH / 2 + 3, y: jet.y - 1.5, width: JET_LENGTH - 6, height: 3 }, WATER_LIGHT, 1.5);
    // 뒤에 흩어지는 물방울
    fillCircle(ctx, { x: jet.x - dir * (JET_LENGTH / 2 + 5), y: jet.y - 2, radius: 2.2 }, WATER);
    fillCircle(ctx, { x: jet.x - dir * (JET_LENGTH / 2 + 11), y: jet.y + 2, radius: 1.6 }, WATER);
  }
}
