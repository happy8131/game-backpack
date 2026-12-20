import { fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import type { Coin } from './coins';
import { COIN_RADIUS, RUNNER_WORLD_SIZE } from './physics';
import { courseToScreenX } from './obstacles';
import { drawSprite } from '../action/sprites';
import type { RunnerSprites } from './sprites';
import type { RunnerWorld } from './world';

// 간식 그리기 (2026-12-17, 동전 → 간식): 사탕(분홍 줄무늬 사탕, 양쪽 포장 끝), 체리(빨간 두 알과 초록 꼭지),
// 딸기(빨간 딸기와 씨, 초록 잎). 제자리에서 살짝 둥실거린다 (주운 것은 그리지 않음)

const COLORS = {
  candy: '#ff6fae',
  candyStripe: '#ffffff',
  wrapper: '#ffb3d4',
  cherry: '#e0243a',
  cherryShine: '#ff9aa6',
  stem: '#3d8b2f',
  berry: '#e8323f',
  seed: '#ffe27a',
  leaf: '#45a83a',
};
// 둥실거리는 높이와 빠르기
const BOB_HEIGHT = 2;
const BOB_SPEED = 4;

function drawCandy(ctx: DrawContext, x: number, y: number): void {
  'worklet';
  const r = COIN_RADIUS;
  // 양쪽 포장 끝 (나비 모양)
  fillPolygon(ctx, [[x - r + 2, y], [x - r - 6, y - 6], [x - r - 6, y + 6]], COLORS.wrapper);
  fillPolygon(ctx, [[x + r - 2, y], [x + r + 6, y - 6], [x + r + 6, y + 6]], COLORS.wrapper);
  fillCircle(ctx, { x, y, radius: r * 0.85 }, COLORS.candy);
  // 하얀 줄무늬 두 개
  fillPolygon(ctx, [[x - 4, y - 7], [x - 1, y - 7], [x + 4, y + 7], [x + 1, y + 7]], COLORS.candyStripe);
  fillPolygon(ctx, [[x - 7, y - 3], [x - 5, y - 5], [x - 1, y + 6], [x - 3, y + 7]], COLORS.candyStripe);
}

function drawCherry(ctx: DrawContext, x: number, y: number): void {
  'worklet';
  // 꼭지: 위 한 점에서 두 알로 갈라진다
  fillPolygon(ctx, [[x + 1, y - 10], [x + 3, y - 10], [x - 4, y + 1], [x - 6, y + 1]], COLORS.stem);
  fillPolygon(ctx, [[x + 1, y - 10], [x + 3, y - 10], [x + 6, y + 2], [x + 4, y + 2]], COLORS.stem);
  fillPolygon(ctx, [[x + 2, y - 10], [x + 9, y - 13], [x + 7, y - 8]], COLORS.leaf);
  fillCircle(ctx, { x: x - 5, y: y + 4, radius: 5.5 }, COLORS.cherry);
  fillCircle(ctx, { x: x + 5, y: y + 5, radius: 5.5 }, COLORS.cherry);
  fillCircle(ctx, { x: x - 7, y: y + 2, radius: 1.6 }, COLORS.cherryShine);
  fillCircle(ctx, { x: x + 3, y: y + 3, radius: 1.6 }, COLORS.cherryShine);
}

function drawBerry(ctx: DrawContext, x: number, y: number): void {
  'worklet';
  // 둥근 윗부분과 아래로 뾰족한 몸통
  fillCircle(ctx, { x: x - 4, y: y - 2, radius: 6 }, COLORS.berry);
  fillCircle(ctx, { x: x + 4, y: y - 2, radius: 6 }, COLORS.berry);
  fillPolygon(ctx, [[x - 10, y - 1], [x + 10, y - 1], [x, y + 11]], COLORS.berry);
  // 씨
  fillCircle(ctx, { x: x - 4, y: y, radius: 1.1 }, COLORS.seed);
  fillCircle(ctx, { x: x + 4, y: y, radius: 1.1 }, COLORS.seed);
  fillCircle(ctx, { x, y: y + 4, radius: 1.1 }, COLORS.seed);
  fillCircle(ctx, { x: x - 2, y: y - 4, radius: 1.1 }, COLORS.seed);
  fillCircle(ctx, { x: x + 3, y: y - 5, radius: 1.1 }, COLORS.seed);
  // 잎 왕관
  fillPolygon(ctx, [[x - 8, y - 7], [x, y - 10], [x + 8, y - 7], [x, y - 5]], COLORS.leaf);
  fillPolygon(ctx, [[x - 1, y - 9], [x + 1, y - 9], [x + 1, y - 14], [x - 1, y - 14]], COLORS.leaf);
}

function drawTreat(ctx: DrawContext, coin: Coin, x: number, y: number): void {
  'worklet';
  if (coin.kind === 'berry') drawBerry(ctx, x, y);
  else if (coin.kind === 'cherry') drawCherry(ctx, x, y);
  else drawCandy(ctx, x, y);
}

// 간식 그림 크기 (판정 지름 18보다 조금 크게, 2026-12-20 그림)
const TREAT_DRAW = COIN_RADIUS * 2.6;

export function drawCoins(ctx: DrawContext, world: RunnerWorld, sprites: RunnerSprites): void {
  'worklet';
  for (let i = world.nextCoin; i < world.coins.length; i++) {
    const coin = world.coins[i];
    const x = courseToScreenX(world, coin.x);
    if (x > RUNNER_WORLD_SIZE.width + COIN_RADIUS + 8) break;
    if (coin.taken || x < -COIN_RADIUS - 8) continue;
    const bob = Math.sin(world.time * BOB_SPEED + coin.x * 0.05) * BOB_HEIGHT;
    const image = coin.kind === 'berry' ? sprites['treat-berry'] : coin.kind === 'cherry' ? sprites['treat-cherry'] : sprites['treat-candy'];
    if (image === null) {
      drawTreat(ctx, coin, x, coin.y + bob);
      continue;
    }
    const scale = TREAT_DRAW / Math.max(image.width(), image.height());
    // 살짝 좌우로 까딱거린다
    drawSprite(ctx, image, x, coin.y + bob, image.width() * scale, image.height() * scale, {
      rotation: Math.sin(world.time * 3 + coin.x * 0.03) * 0.12,
    });
  }
}
