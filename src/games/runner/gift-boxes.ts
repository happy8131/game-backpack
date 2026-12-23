import { boxesOverlap, type Box } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { groundTopAt } from './ground';
import { mountBike } from './bike';
import { putOnShoes } from './shoes';
import { BIKE_TO_POINTS, GIFT_BOX_SIZE, GIFT_PUSH_SECONDS, ITEM_GRAVITY, ITEM_POP_SPEED, ITEM_SIZE } from './physics';
import { addScorePopup } from './score-popups';
import { getPlayerBox } from './player';
import type { RunnerEvent, RunnerWorld } from './world';

// 선물 상자와 아이템 (worklet, 2026-12-19 18-5b): 길에 놓인 선물 상자를 몸으로 부딪히거나 물풍선으로 깨면
// 아이템이 튀어 올랐다 땅에 떨어진다. 몸에 닿으면 얻는다. 아이템은 전기자전거와 번개 운동화

export type ItemKind = 'bike' | 'shoes';

export type GiftBox = {
  // 코스 위 왼쪽 끝 위치, 위쪽 끝 높이(화면 좌표), 깼는지, 안에 든 아이템
  x: number;
  y: number;
  opened: boolean;
  item: ItemKind;
};

export type Item = {
  // 코스 위 가운데 위치, 세로 속도, 땅에 내려앉았는지, 얻었는지
  x: number;
  y: number;
  vy: number;
  landed: boolean;
  taken: boolean;
  kind: ItemKind;
};

const BOX_COLORS = ['#e5484d', '#ffd23f', '#ffffff'] as const;

export function giftBoxRect(box: GiftBox): Box {
  'worklet';
  return { x: box.x, y: box.y, width: GIFT_BOX_SIZE, height: GIFT_BOX_SIZE };
}

// 상자를 깬다: 조각을 흩뿌리고 아이템이 튀어 오른다
export function openGiftBox(world: RunnerWorld, box: GiftBox, events: RunnerEvent[]): void {
  'worklet';
  if (box.opened) return;
  box.opened = true;
  const centerX = box.x + GIFT_BOX_SIZE / 2;
  spawnBurst(world.particles, {
    x: centerX - world.scroll, y: box.y + GIFT_BOX_SIZE / 2, count: 14, colors: BOX_COLORS,
    speed: 220, upward: true, size: 5, life: 0.5, gravity: true,
  });
  world.items.push({ x: centerX, y: box.y + GIFT_BOX_SIZE / 2, vy: -ITEM_POP_SPEED, landed: false, taken: false, kind: box.item });
  events.push({ type: 'giftOpen' });
}

// 몸에 닿은 상자 깨기, 아이템 떨어뜨리기와 줍기
export function updateGiftBoxes(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  const body = getPlayerBox(world);
  const bodyCourse: Box = { x: world.distance, y: body.y, width: body.width, height: body.height };
  for (const box of world.giftBoxes) {
    if (!box.opened && boxesOverlap(bodyCourse, giftBoxRect(box))) {
      openGiftBox(world, box, events);
      // 몸·자전거로 깨면 뒤로 살짝 밀려서 튀어나온 아이템을 먹을 수 있게 (도토리로 깨면 안 밀림)
      if (world.shoes <= 0) {
        world.pushBack = GIFT_PUSH_SECONDS;
        world.shake = Math.max(world.shake, 0.12);
      }
    }
  }
  for (const item of world.items) {
    if (item.taken) continue;
    if (!item.landed) {
      item.vy += ITEM_GRAVITY * dt;
      item.y += item.vy * dt;
      const ground = groundTopAt(world.ground, item.x);
      if (item.vy > 0 && ground !== null && item.y + ITEM_SIZE / 2 >= ground) {
        item.y = ground - ITEM_SIZE / 2;
        item.landed = true;
      }
    }
    const itemBox: Box = { x: item.x - ITEM_SIZE / 2, y: item.y - ITEM_SIZE / 2, width: ITEM_SIZE, height: ITEM_SIZE };
    if (item.vy > -ITEM_POP_SPEED * 0.5 && boxesOverlap(bodyCourse, itemBox)) {
      item.taken = true;
      if (item.kind === 'shoes') putOnShoes(world, events);
      else if (world.shoes > 0) {
        // 번개 운동화를 신은 채 자전거를 먹으면 타지 않고 점수로 (2026-12-23 사용자 결정)
        world.score += BIKE_TO_POINTS;
        addScorePopup(world, item.x, item.y - ITEM_SIZE / 2 - 6, BIKE_TO_POINTS);
        events.push({ type: 'coin', score: world.score });
      } else mountBike(world, events);
    }
  }
}
