import { fillBox, type DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import { GIFT_BOX_SIZE, ITEM_SIZE, RUNNER_WORLD_SIZE } from './physics';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 선물 상자·아이템(전기자전거·번개 운동화)·날아가는 자전거 그리기 (worklet, 18-5b). 그림이 없으면 간단한 도형
export function drawGiftBoxes(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  const boxImage = sprites['gift-box'];
  for (const box of world.giftBoxes) {
    if (box.opened) continue;
    const x = box.x - world.scroll;
    if (x < -GIFT_BOX_SIZE || x > RUNNER_WORLD_SIZE.width + GIFT_BOX_SIZE) continue;
    // 살짝 들썩여 눈에 띄게
    const wobble = Math.sin(world.time * 5 + box.x) * 0.06;
    if (boxImage) {
      drawSprite(ctx, boxImage, x + GIFT_BOX_SIZE / 2, box.y + GIFT_BOX_SIZE / 2, GIFT_BOX_SIZE * 1.15, GIFT_BOX_SIZE * 1.15, { rotation: wobble });
    } else {
      fillBox(ctx, { x, y: box.y, width: GIFT_BOX_SIZE, height: GIFT_BOX_SIZE }, '#e5484d', 4);
      fillBox(ctx, { x: x + GIFT_BOX_SIZE / 2 - 3, y: box.y, width: 6, height: GIFT_BOX_SIZE }, '#ffd23f');
    }
  }
  const bikeImage = sprites['item-bike'];
  for (const item of world.items) {
    if (item.taken) continue;
    const x = item.x - world.scroll;
    const bob = item.landed ? Math.sin(world.time * 4) * 2 : 0;
    const image = item.kind === 'bike' ? bikeImage : sprites['item-shoes'];
    if (image) {
      const w = (image.width() / image.height()) * ITEM_SIZE;
      drawSprite(ctx, image, x, item.y + bob, w, ITEM_SIZE);
    } else {
      const color = item.kind === 'bike' ? '#3c87f7' : '#ffd23f';
      fillBox(ctx, { x: x - ITEM_SIZE / 2, y: item.y - ITEM_SIZE / 2 + bob, width: ITEM_SIZE, height: ITEM_SIZE }, color, 6);
    }
  }
  const flying = world.flyingBike;
  if (flying && bikeImage) {
    const w = (bikeImage.width() / bikeImage.height()) * ITEM_SIZE;
    drawSprite(ctx, bikeImage, flying.x - world.scroll, flying.y, w, ITEM_SIZE, { rotation: flying.spin });
  }
}
