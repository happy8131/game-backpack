import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import type { Enemy, EnemyKind } from './enemies';
import { drawDart, drawGull, drawPuffer } from './draw-swimmers';
import { crabFrame, drawEnemySprite } from './draw-sprites';
import { CRAB_HEIGHT, JELLY_RADIUS } from './physics';
import type { BubbleSprites } from './sprites';

// 적 그리기 (worklet). 화가 난 적(방울에서 빠져나온 적)은 더 진한 빨강·보라로 그린다.
// drawEnemyShape는 방울 안에 갇힌 모습에도 쓴다 (scale로 작게)

const CRAB = '#ef6f4f';
const CRAB_ANGRY = '#c92a2a';
const CRAB_DARK = '#a8432c';
const JELLY = 'rgba(244, 143, 210, 0.85)';
const JELLY_ANGRY = 'rgba(156, 54, 181, 0.9)';
const JELLY_TENTACLE = '#f3a6dc';
const EYE_WHITE = '#ffffff';
const EYE = '#1f1a17';

// 꽃게: 넓적한 등딱지, 집게 두 개, 눈 두 개, 다리. (cx, cy)는 몸 가운데
function drawCrab(ctx: DrawContext, cx: number, cy: number, scale: number, angry: boolean, phase: number): void {
  'worklet';
  const s = scale;
  const body = angry ? CRAB_ANGRY : CRAB;
  const legLift = Math.sin(phase) * 1.5 * s;
  // 다리
  for (let side = -1; side <= 1; side += 2) {
    for (let leg = 0; leg < 3; leg += 1) {
      const lx = cx + side * (5 + leg * 3) * s;
      fillBox(ctx, { x: lx - 1 * s, y: cy + 3 * s + (leg % 2 === 0 ? legLift : -legLift), width: 2 * s, height: 4 * s }, CRAB_DARK);
    }
  }
  // 집게
  fillCircle(ctx, { x: cx - 12 * s, y: cy - 3 * s, radius: 4 * s }, body);
  fillCircle(ctx, { x: cx + 12 * s, y: cy - 3 * s, radius: 4 * s }, body);
  fillPolygon(
    ctx,
    [
      [cx - 14 * s, cy - 7 * s],
      [cx - 10 * s, cy - 5 * s],
      [cx - 13 * s, cy - 3 * s],
    ],
    CRAB_DARK
  );
  fillPolygon(
    ctx,
    [
      [cx + 14 * s, cy - 7 * s],
      [cx + 10 * s, cy - 5 * s],
      [cx + 13 * s, cy - 3 * s],
    ],
    CRAB_DARK
  );
  // 등딱지
  fillBox(ctx, { x: cx - 9 * s, y: cy - 6 * s, width: 18 * s, height: 10 * s }, body, 5 * s);
  // 눈 (줄기 위)
  fillBox(ctx, { x: cx - 4 * s, y: cy - 10 * s, width: 1.5 * s, height: 5 * s }, CRAB_DARK);
  fillBox(ctx, { x: cx + 2.5 * s, y: cy - 10 * s, width: 1.5 * s, height: 5 * s }, CRAB_DARK);
  fillCircle(ctx, { x: cx - 3.3 * s, y: cy - 10 * s, radius: 2.2 * s }, EYE_WHITE);
  fillCircle(ctx, { x: cx + 3.3 * s, y: cy - 10 * s, radius: 2.2 * s }, EYE_WHITE);
  fillCircle(ctx, { x: cx - 3.3 * s, y: cy - 10 * s, radius: 1 * s }, EYE);
  fillCircle(ctx, { x: cx + 3.3 * s, y: cy - 10 * s, radius: 1 * s }, EYE);
}

// 해파리: 둥근 머리, 흔들리는 촉수, 눈
function drawJelly(ctx: DrawContext, cx: number, cy: number, scale: number, angry: boolean, phase: number): void {
  'worklet';
  const s = scale;
  for (let index = -2; index <= 2; index += 1) {
    const sway = Math.sin(phase + index) * 2 * s;
    fillBox(ctx, { x: cx + index * 3.5 * s - 1 * s + sway, y: cy, width: 2 * s, height: 9 * s }, JELLY_TENTACLE, 1 * s);
  }
  fillCircle(ctx, { x: cx, y: cy - 1 * s, radius: JELLY_RADIUS * s }, angry ? JELLY_ANGRY : JELLY);
  fillBox(ctx, { x: cx - JELLY_RADIUS * s, y: cy - 1 * s, width: JELLY_RADIUS * 2 * s, height: 3 * s }, angry ? JELLY_ANGRY : JELLY);
  fillCircle(ctx, { x: cx - 3.5 * s, y: cy - 2 * s, radius: 1.4 * s }, EYE);
  fillCircle(ctx, { x: cx + 3.5 * s, y: cy - 2 * s, radius: 1.4 * s }, EYE);
}

// mode·dir: 떠다니는 적의 상태(부푼 복어, 돌진 직전 떨림)와 바라보는 쪽. 방울 안에 갇힌 모습은 0, 1
export function drawEnemyShape(
  ctx: DrawContext,
  kind: EnemyKind,
  cx: number,
  cy: number,
  scale: number,
  angry: boolean,
  phase: number,
  mode = 0,
  dir = 1,
  image: SkImage | null = null
): void {
  'worklet';
  if (image) {
    drawEnemySprite(ctx, image, kind, cx, cy, scale, angry, phase, mode, dir);
    return;
  }
  if (kind === 'crab') drawCrab(ctx, cx, cy, scale, angry, phase);
  else if (kind === 'jelly') drawJelly(ctx, cx, cy, scale, angry, phase);
  else if (kind === 'puffer') drawPuffer(ctx, cx, cy, scale, angry, phase, mode === 1, dir);
  else if (kind === 'dart') drawDart(ctx, cx, cy, scale, angry, mode === 2 ? phase : 0, dir);
  else drawGull(ctx, cx, cy, scale, angry, phase, dir);
}

export function drawEnemies(ctx: DrawContext, enemies: readonly Enemy[], sprites: BubbleSprites): void {
  'worklet';
  for (const enemy of enemies) {
    // 꽃게는 발 기준이라 몸 가운데로 옮겨 그린다
    const cy = enemy.kind === 'crab' ? enemy.y - CRAB_HEIGHT / 2 : enemy.y;
    // 꽃게는 걷기 그림 두 장을 번갈아
    const image = enemy.kind === 'crab' ? crabFrame(sprites, enemy.phase) : sprites[`enemy-${enemy.kind}`];
    drawEnemyShape(ctx, enemy.kind, enemy.x, cy, 1, enemy.angry, enemy.phase, enemy.mode, enemy.dir, image);
  }
}
