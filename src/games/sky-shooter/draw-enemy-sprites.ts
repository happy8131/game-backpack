import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, strokeLine, type DrawContext } from '../action/drawing';
import { drawSprite, fitSprite } from '../action/sprites';
import {
  DIVER_AIM_SECONDS,
  MINE_FUSE_SECONDS,
  SHIELD_HALF_WIDTH,
  SHIELD_HP,
  SNIPER_AIM_SECONDS,
  SNIPER_LOCK_SECONDS,
  type EnemyKind,
} from './physics';
import type { Enemy } from './world';

// 적을 그림으로 그리기 (worklet). 판정 크기(ENEMY_KINDS)는 그대로 두고 그림만 조금 크게 그린다.
// 그림 위에 움직이는 표시를 겹친다: 저격기 조준선, 돌진기 떨림과 눈빛, 방패기 방패 상태, 기뢰 불빛.
// 맞으면 그림 모양 그대로 하얗게 번쩍인다.

// 종류별로 그림을 넣을 상자 (비율은 그림 그대로)
const SPRITE_BOX: Record<EnemyKind, { width: number; height: number }> = {
  scout: { width: 40, height: 40 },
  zigzag: { width: 42, height: 42 },
  gunner: { width: 56, height: 56 },
  diver: { width: 34, height: 46 },
  sniper: { width: 40, height: 52 },
  shield: { width: 58, height: 54 },
  mine: { width: 36, height: 36 },
  elite: { width: 72, height: 68 },
};

const FLASH_TINT = '#ffffff';
const FLASH_ALPHA = 0.75;

const COLORS = {
  aimLine: 'rgba(255, 93, 143, 0.45)',
  aimLineLocked: 'rgba(255, 59, 59, 0.9)',
  warn: '#ffffff',
  mineLight: '#ff4d4d',
  shieldGlow: 'rgba(191, 224, 255, ALPHA)',
  shieldBroken: 'rgba(20, 24, 34, 0.8)',
  crack: '#9ec5ff',
};

// 저격기 조준선: 따라오는 동안은 옅게, 고정되면 진하고 굵게 (도형 그리기와 함께 쓴다)
export function drawSniperAim(ctx: DrawContext, enemy: Enemy): void {
  'worklet';
  if (enemy.state !== 'aim') return;
  const locked = enemy.stateTime >= SNIPER_AIM_SECONDS - SNIPER_LOCK_SECONDS;
  strokeLine(
    ctx,
    { x: enemy.x, y: enemy.y + 10 },
    { x: enemy.aimX, y: enemy.aimY },
    locked ? COLORS.aimLineLocked : COLORS.aimLine,
    locked ? 2.5 : 1.2
  );
}

// 그림을 돌리는 각도 (시계 방향 라디안). 그림은 모두 아래쪽(내 비행기 쪽)을 향한다.
// 저격기 그림은 총신이 위를 향해 그려져 있어서 뒤집는다
function spriteRotation(enemy: Enemy): number {
  'worklet';
  switch (enemy.kind) {
    case 'scout':
      return -enemy.heading;
    case 'diver':
      return enemy.state === 'charge' ? -enemy.heading : 0;
    case 'sniper':
      return Math.PI;
    case 'mine':
      // 기뢰는 천천히 돈다
      return enemy.age * 0.8;
    default:
      return 0;
  }
}

// 방패기 방패: 남아 있으면 판이 밝게 빛나고, 다 깨지면 어둡게 금 간 판
function drawShieldState(ctx: DrawContext, enemy: Enemy): void {
  'worklet';
  const { x, y } = enemy;
  const plate = { x: x - SHIELD_HALF_WIDTH - 3, y: y + 11, width: (SHIELD_HALF_WIDTH + 3) * 2, height: 9 };
  if (enemy.shieldHp > 0) {
    const alpha = 0.15 + 0.35 * (enemy.shieldHp / SHIELD_HP);
    fillBox(ctx, plate, COLORS.shieldGlow.replace('ALPHA', alpha.toFixed(2)), 3);
    return;
  }
  fillBox(ctx, plate, COLORS.shieldBroken, 3);
  strokeLine(ctx, { x: x - 8, y: y + 12 }, { x: x - 2, y: y + 19 }, COLORS.crack, 1.2);
  strokeLine(ctx, { x: x + 3, y: y + 12 }, { x: x + 9, y: y + 18 }, COLORS.crack, 1.2);
}

export function drawEnemySprite(ctx: DrawContext, enemy: Enemy, image: SkImage, flash: boolean): void {
  'worklet';
  if (enemy.kind === 'sniper') drawSniperAim(ctx, enemy);

  // 돌진기는 멈칫하는 동안 점점 세게 떤다
  const aiming = enemy.kind === 'diver' && enemy.state === 'aim';
  const tremble = aiming ? (enemy.stateTime / DIVER_AIM_SECONDS) * 3 : 0;
  const x = enemy.x + (Math.random() - 0.5) * tremble * 2;
  const { y } = enemy;

  const box = SPRITE_BOX[enemy.kind];
  const { width, height } = fitSprite(image, box.width, box.height);
  drawSprite(ctx, image, x, y, width, height, {
    rotation: spriteRotation(enemy),
    tint: FLASH_TINT,
    tintAlpha: flash ? FLASH_ALPHA : 0,
  });

  if (aiming) fillCircle(ctx, { x, y: y + 2, radius: 3 }, COLORS.warn);
  if (enemy.kind === 'shield') drawShieldState(ctx, enemy);
  if (enemy.kind === 'mine') {
    // 가운데 불빛이 터질 때가 다가올수록 빠르게 깜빡인다
    const urgency = Math.min(1, enemy.age / MINE_FUSE_SECONDS);
    if (Math.sin(enemy.age * (6 + urgency * 30)) > 0) fillCircle(ctx, { x, y, radius: 3 + urgency * 2.5 }, COLORS.mineLight);
  }
}
