import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, fillPolygon, strokeLine, type DrawContext } from '../action/drawing';
import { drawSprite } from '../action/sprites';
import { screenYOf } from './draw-road';
import { CAN_SIZE, OBSTACLE_SIZES, PAD_SIZE } from './physics';
import type { RacerSprites } from './sprites';
import type { BoostCan, BoostPad, Obstacle } from './track-objects';
import type { RaceWorld } from './world';

// 코스 위 물체 그리기 (worklet): 부스터 발판(도로에 칠한 것이라 맨 아래), 캔, 장애물
// 2026-12-21: 그림이 있으면 그림으로 (발판·캔·고깔·기름·트럭·회전초), 없으면 아래 도형으로

const PAD = '#ffd43b';
const PAD_ARROW = '#f08c00';
const CONE = '#ff7a1a';
const CONE_STRIPE = '#ffffff';
const CONE_BASE = '#2b2b2b';
const CONE_SHADOW = 'rgba(0, 0, 0, 0.25)';
const OIL = '#1f2329';
const OIL_SHINE = '#4b5563';
const TRUCK = '#3b82c4';
const TRUCK_CAB = '#2a5f91';
const TRUCK_GLASS = '#bfe6ff';
const TUMBLEWEED = '#c49a5a';
const TUMBLEWEED_DARK = '#8a6534';
const CAN = '#e5484d';
const CAN_LIGHT = '#ffd43b';

function visible(world: RaceWorld, y: number): boolean {
  'worklet';
  return y > -80 && y < world.viewHeight + 80;
}

// 발판: 노란 판에 위를 가리키는 화살표 두 개 (흐르는 듯 반짝임)
function drawPad(ctx: DrawContext, pad: BoostPad, y: number, time: number, image: SkImage | null): void {
  'worklet';
  if (image !== null) {
    // 판 그림이 살짝 반짝인다
    drawSprite(ctx, image, pad.x, y, PAD_SIZE.width, PAD_SIZE.length + 4, { alpha: 0.85 + 0.15 * Math.sin(time * 8) });
    return;
  }
  fillBox(ctx, { x: pad.x - PAD_SIZE.width / 2, y: y - PAD_SIZE.length / 2, width: PAD_SIZE.width, height: PAD_SIZE.length }, PAD, 5);
  for (let index = 0; index < 2; index += 1) {
    const tipY = y - PAD_SIZE.length / 2 + 6 + index * 16 - ((time * 30) % 6);
    fillPolygon(
      ctx,
      [
        [pad.x, tipY],
        [pad.x + 12, tipY + 10],
        [pad.x - 12, tipY + 10],
      ],
      PAD_ARROW
    );
  }
}

// 캔: 빨간 깡통에 노란 번개, 위아래로 살짝 떠다님
function drawCan(ctx: DrawContext, can: BoostCan, y: number, time: number, image: SkImage | null): void {
  'worklet';
  const bob = Math.sin(time * 5 + can.d) * 2;
  const top = y - CAN_SIZE / 2 + bob;
  fillCircle(ctx, { x: can.x, y: y + bob, radius: CAN_SIZE / 2 + 3 }, 'rgba(255, 212, 59, 0.35)');
  if (image !== null) {
    const height = CAN_SIZE + 6;
    drawSprite(ctx, image, can.x, y + bob, height * (image.width() / image.height()), height);
    return;
  }
  fillBox(ctx, { x: can.x - 7, y: top, width: 14, height: CAN_SIZE }, CAN, 4);
  fillPolygon(
    ctx,
    [
      [can.x + 2, top + 3],
      [can.x - 4, top + 10],
      [can.x, top + 10],
      [can.x - 2, top + 15],
      [can.x + 4, top + 8],
      [can.x, top + 8],
    ],
    CAN_LIGHT
  );
}

function drawObstacle(ctx: DrawContext, obstacle: Obstacle, y: number, sprites: RacerSprites): void {
  'worklet';
  const size = OBSTACLE_SIZES[obstacle.kind];
  const x = obstacle.x;
  const image = sprites[`obstacle-${obstacle.kind}`];
  if (image !== null) {
    // 튕겨 나간 고깔·회전초는 점점 작아진다
    const scale = obstacle.knocked ? Math.max(0.2, 1 - obstacle.flyTime * 1.4) : 1;
    if (obstacle.kind === 'cone') {
      const height = 26 * scale;
      const base = y + 8 * scale;
      fillBox(ctx, { x: x - 13 * scale, y: base - 2, width: 26 * scale, height: 5 * scale }, CONE_SHADOW, 3);
      drawSprite(ctx, image, x, base - height / 2, height * (image.width() / image.height()), height);
    } else if (obstacle.kind === 'tumbleweed') {
      const side = 25 * scale;
      fillBox(ctx, { x: x - side / 2, y: y + side / 2 - 3, width: side, height: 5 }, CONE_SHADOW, 3);
      drawSprite(ctx, image, x, y, side, side, { rotation: x / 9 });
    } else if (obstacle.kind === 'oil') {
      drawSprite(ctx, image, x, y, size.width + 4, size.length);
    } else {
      drawSprite(ctx, image, x, y, size.width + 2, size.length + 4);
    }
    return;
  }
  if (obstacle.kind === 'cone') {
    // 옆에서 본 공사 고깔: 그림자, 검은 받침, 흰 띠 두 줄이 있는 주황 삼각형 (튕겨 나가면 점점 작아짐).
    // 위에서 본 동그라미는 먹는 아이템처럼 보여서 바꿈 (2026-12-18 사용자 의견)
    const scale = obstacle.knocked ? Math.max(0.2, 1 - obstacle.flyTime * 1.4) : 1;
    const half = 10 * scale;
    const height = 24 * scale;
    const base = y + 8 * scale;
    fillBox(ctx, { x: x - half - 3, y: base - 1, width: (half + 3) * 2, height: 5 * scale }, CONE_SHADOW, 3);
    fillBox(ctx, { x: x - half - 2, y: base - 4 * scale, width: (half + 2) * 2, height: 5 * scale }, CONE_BASE, 1.5);
    fillPolygon(
      ctx,
      [
        [x - half, base - 3 * scale],
        [x + half, base - 3 * scale],
        [x + 2 * scale, base - height],
        [x - 2 * scale, base - height],
      ],
      CONE
    );
    // 흰 띠: 고깔 높이의 1/3, 2/3 자리 (그 높이의 고깔 폭에 맞춘 사다리꼴)
    for (const band of [0.32, 0.62]) {
      const bandY = base - 3 * scale - (height - 3 * scale) * band;
      const w = half - (half - 2 * scale) * band;
      const thick = 3.5 * scale;
      fillPolygon(
        ctx,
        [
          [x - w, bandY],
          [x + w, bandY],
          [x + w - thick * 0.35, bandY - thick],
          [x - w + thick * 0.35, bandY - thick],
        ],
        CONE_STRIPE
      );
    }
    return;
  }
  if (obstacle.kind === 'tumbleweed') {
    // 회전초: 마른 풀 덩이. 구르는 방향으로 가지 무늬가 돈다 (튕겨 나가면 점점 작아짐)
    const scale = obstacle.knocked ? Math.max(0.2, 1 - obstacle.flyTime * 1.4) : 1;
    const radius = 11 * scale;
    fillBox(ctx, { x: x - radius, y: y + radius - 3, width: radius * 2, height: 5 }, CONE_SHADOW, 3);
    fillCircle(ctx, { x, y, radius }, TUMBLEWEED);
    const turn = x / 9;
    for (let branch = 0; branch < 4; branch += 1) {
      const angle = turn + (branch * Math.PI) / 4;
      const dx = Math.cos(angle) * radius * 0.9;
      const dy = Math.sin(angle) * radius * 0.9;
      strokeLine(ctx, { x: x - dx, y: y - dy }, { x: x + dx, y: y + dy }, TUMBLEWEED_DARK, 1.6);
    }
    fillCircle(ctx, { x: x - radius * 0.3, y: y - radius * 0.35, radius: radius * 0.25 }, '#e3c38a');
    return;
  }
  if (obstacle.kind === 'oil') {
    fillCircle(ctx, { x: x - 8, y: y + 2, radius: 10 }, OIL);
    fillCircle(ctx, { x: x + 7, y: y - 3, radius: 11 }, OIL);
    fillCircle(ctx, { x: x + 2, y: y + 6, radius: 8 }, OIL);
    fillCircle(ctx, { x: x + 5, y: y - 6, radius: 3 }, OIL_SHINE);
    return;
  }
  // 트럭: 앞(위쪽)에 운전석, 뒤에 짐칸
  const left = x - size.width / 2;
  const top = y - size.length / 2;
  fillBox(ctx, { x: left - 3, y: top + 8, width: 4, height: 10 }, '#222222', 2);
  fillBox(ctx, { x: left + size.width - 1, y: top + 8, width: 4, height: 10 }, '#222222', 2);
  fillBox(ctx, { x: left - 3, y: top + size.length - 16, width: 4, height: 10 }, '#222222', 2);
  fillBox(ctx, { x: left + size.width - 1, y: top + size.length - 16, width: 4, height: 10 }, '#222222', 2);
  fillBox(ctx, { x: left, y: top, width: size.width, height: 20 }, TRUCK_CAB, 5);
  fillBox(ctx, { x: left + 4, y: top + 3, width: size.width - 8, height: 6 }, TRUCK_GLASS, 2);
  fillBox(ctx, { x: left, y: top + 22, width: size.width, height: size.length - 22 }, TRUCK, 3);
  fillBox(ctx, { x: left + 4, y: top + 28, width: size.width - 8, height: 2 }, TRUCK_CAB);
  fillBox(ctx, { x: left + 4, y: top + 40, width: size.width - 8, height: 2 }, TRUCK_CAB);
}

export function drawPads(ctx: DrawContext, world: RaceWorld, sprites: RacerSprites): void {
  'worklet';
  for (const pad of world.pads) {
    const y = screenYOf(world, pad.d);
    if (visible(world, y)) drawPad(ctx, pad, y, world.time, sprites['item-pad']);
  }
}

export function drawTrackObjects(ctx: DrawContext, world: RaceWorld, sprites: RacerSprites): void {
  'worklet';
  for (const can of world.cans) {
    if (can.taken) continue;
    const y = screenYOf(world, can.d);
    if (visible(world, y)) drawCan(ctx, can, y, world.time, sprites['item-can']);
  }
  for (const obstacle of world.obstacles) {
    const y = screenYOf(world, obstacle.d);
    if (visible(world, y)) drawObstacle(ctx, obstacle, y, sprites);
  }
}
