import { fillBox, fillCircle, fillPolygon, strokeLine, type DrawContext } from '../action/drawing';
import {
  DIVER_AIM_SECONDS,
  ENEMY_KINDS,
  MINE_FUSE_SECONDS,
  SHIELD_HALF_WIDTH,
  SHIELD_HP,
  SNIPER_AIM_SECONDS,
  SNIPER_LOCK_SECONDS,
} from './physics';
import type { Enemy, SkyShooterWorld } from './world';

// 적 그리기 (도형): 정찰기(빨간 삼각형), 지그재그기(보라 마름모), 포대기(주황 포대),
// 돌진기(청록 화살촉, 멈칫할 때 떨림), 저격기(분홍 날개, 조준선), 중간 보스(금색 큰 기체),
// 방패기(파란 몸체와 아래쪽 방패), 기뢰(가시 달린 공, 터질 때가 다가오면 불빛이 빨라짐).
// 기체는 나아가는 쪽을 향한다.

const COLORS = {
  scoutDark: '#a3262a',
  zigzagLight: '#e0c4f4',
  gunnerDark: '#7a3a0a',
  diverDark: '#0b6b60',
  sniperDark: '#8a1f63',
  eliteDark: '#3a3f4b',
  eliteCore: '#ff5d5d',
  shieldDark: '#1f4f8a',
  mineSpike: '#5b6475',
  mineLight: '#ff4d4d',
  window: '#ffe8a3',
  aimLine: 'rgba(255, 93, 143, 0.45)',
  aimLineLocked: 'rgba(255, 59, 59, 0.9)',
  warn: '#ffffff',
  flash: '#ffffff',
};

// (x, y)를 중심으로 각도만큼 돌린 점들 (기체가 나아가는 쪽을 보게)
function rotate(points: [number, number][], x: number, y: number, heading: number): [number, number][] {
  'worklet';
  // heading 0은 아래쪽. 그림은 아래쪽을 향하도록 그렸으므로 -heading만큼 돌린다
  const cos = Math.cos(-heading);
  const sin = Math.sin(-heading);
  return points.map(([px, py]) => [x + px * cos - py * sin, y + px * sin + py * cos]);
}

function bodyColor(enemy: Enemy, flash: boolean): string {
  'worklet';
  return flash ? COLORS.flash : ENEMY_KINDS[enemy.kind].color;
}

function drawScout(ctx: DrawContext, enemy: Enemy, flash: boolean): void {
  'worklet';
  const { x, y, heading } = enemy;
  fillPolygon(ctx, rotate([[-15, -12], [15, -12], [0, 14]], x, y, heading), bodyColor(enemy, flash));
  fillCircle(ctx, { x, y, radius: 5 }, flash ? COLORS.flash : COLORS.scoutDark);
}

function drawZigzag(ctx: DrawContext, enemy: Enemy, flash: boolean): void {
  'worklet';
  const { x, y } = enemy;
  fillPolygon(ctx, [[x, y - 15], [x + 16, y], [x, y + 15], [x - 16, y]], bodyColor(enemy, flash));
  fillCircle(ctx, { x, y, radius: 5 }, COLORS.zigzagLight);
}

function drawGunner(ctx: DrawContext, enemy: Enemy, flash: boolean): void {
  'worklet';
  const { x, y } = enemy;
  const dark = flash ? COLORS.flash : COLORS.gunnerDark;
  // 포신 3개 (아래쪽)
  for (const offset of [-9, 0, 9]) fillBox(ctx, { x: x + offset - 3, y: y + 6, width: 6, height: 13 }, dark, 2);
  // 몸체와 양쪽 날개
  fillPolygon(ctx, [[x - 22, y - 4], [x - 12, y - 12], [x - 12, y + 8]], dark);
  fillPolygon(ctx, [[x + 22, y - 4], [x + 12, y - 12], [x + 12, y + 8]], dark);
  fillBox(ctx, { x: x - 14, y: y - 15, width: 28, height: 26 }, bodyColor(enemy, flash), 7);
  fillCircle(ctx, { x, y: y - 3, radius: 5 }, COLORS.window);
}

function drawDiver(ctx: DrawContext, enemy: Enemy, flash: boolean): void {
  'worklet';
  // 멈칫하는 동안 점점 세게 떨고, 눈이 하얗게 빛난다
  const aiming = enemy.state === 'aim';
  const tremble = aiming ? (enemy.stateTime / DIVER_AIM_SECONDS) * 3 : 0;
  const x = enemy.x + (Math.random() - 0.5) * tremble * 2;
  const y = enemy.y;
  const heading = enemy.state === 'charge' ? enemy.heading : 0;
  fillPolygon(ctx, rotate([[0, 17], [-14, -15], [0, -7], [14, -15]], x, y, heading), bodyColor(enemy, flash));
  fillPolygon(ctx, rotate([[0, 10], [-5, -3], [5, -3]], x, y, heading), flash ? COLORS.flash : COLORS.diverDark);
  if (aiming) fillCircle(ctx, { x, y: y + 2, radius: 3 }, COLORS.warn);
}

function drawSniper(ctx: DrawContext, enemy: Enemy, flash: boolean): void {
  'worklet';
  const { x, y } = enemy;
  // 조준선: 따라오는 동안은 옅게, 고정되면 진하고 굵게
  if (enemy.state === 'aim') {
    const locked = enemy.stateTime >= SNIPER_AIM_SECONDS - SNIPER_LOCK_SECONDS;
    strokeLine(
      ctx,
      { x, y: y + 10 },
      { x: enemy.aimX, y: enemy.aimY },
      locked ? COLORS.aimLineLocked : COLORS.aimLine,
      locked ? 2.5 : 1.2
    );
  }
  const dark = flash ? COLORS.flash : COLORS.sniperDark;
  fillPolygon(ctx, [[x - 18, y - 10], [x - 6, y - 2], [x - 8, y + 6]], dark);
  fillPolygon(ctx, [[x + 18, y - 10], [x + 6, y - 2], [x + 8, y + 6]], dark);
  // 긴 총신
  fillBox(ctx, { x: x - 2, y: y + 2, width: 4, height: 16 }, dark, 1);
  fillCircle(ctx, { x, y: y - 2, radius: 10 }, bodyColor(enemy, flash));
  fillCircle(ctx, { x, y: y - 2, radius: 4 }, COLORS.window);
}

// 중간 보스: 넓은 날개, 양쪽 포신, 붉은 핵 (체력은 보이지 않음, 2026-12-16)
function drawElite(ctx: DrawContext, enemy: Enemy, flash: boolean): void {
  'worklet';
  const { x, y } = enemy;
  const body = bodyColor(enemy, flash);
  const dark = flash ? COLORS.flash : COLORS.eliteDark;
  fillPolygon(ctx, [[x - 30, y - 10], [x - 12, y - 20], [x - 12, y + 12], [x - 26, y + 6]], dark);
  fillPolygon(ctx, [[x + 30, y - 10], [x + 12, y - 20], [x + 12, y + 12], [x + 26, y + 6]], dark);
  for (const side of [-1, 1]) fillBox(ctx, { x: x + side * 16 - 3, y: y + 6, width: 6, height: 16 }, dark, 2);
  fillBox(ctx, { x: x - 16, y: y - 22, width: 32, height: 38 }, body, 10);
  fillPolygon(ctx, [[x - 8, y + 14], [x + 8, y + 14], [x, y + 24]], dark);
  // 핵이 숨쉬듯 커졌다 작아진다
  fillCircle(ctx, { x, y: y - 4, radius: 6 + Math.sin(enemy.age * 8) }, COLORS.eliteCore);

}

// 방패기: 몸체와 날개, 아래쪽에 방패판 (남은 방패만큼 진하게, 다 깨지면 없음)
function drawShield(ctx: DrawContext, enemy: Enemy, flash: boolean): void {
  'worklet';
  const { x, y } = enemy;
  const dark = flash ? COLORS.flash : COLORS.shieldDark;
  fillPolygon(ctx, [[x - 24, y - 2], [x - 10, y - 14], [x - 10, y + 6]], dark);
  fillPolygon(ctx, [[x + 24, y - 2], [x + 10, y - 14], [x + 10, y + 6]], dark);
  fillBox(ctx, { x: x - 12, y: y - 16, width: 24, height: 26 }, bodyColor(enemy, flash), 8);
  fillCircle(ctx, { x, y: y - 4, radius: 4 }, COLORS.window);
  if (enemy.shieldHp > 0) {
    const alpha = 0.45 + 0.55 * (enemy.shieldHp / SHIELD_HP);
    const plate = flash ? COLORS.flash : `rgba(191, 224, 255, ${alpha})`;
    fillBox(ctx, { x: x - SHIELD_HALF_WIDTH - 2, y: y + 12, width: (SHIELD_HALF_WIDTH + 2) * 2, height: 7 }, plate, 3);
  }
}

// 기뢰: 가시 8개 달린 공. 가운데 불빛이 터질 때가 다가올수록 빠르게 깜빡인다
function drawMine(ctx: DrawContext, enemy: Enemy, flash: boolean): void {
  'worklet';
  const { x, y } = enemy;
  const spike = flash ? COLORS.flash : COLORS.mineSpike;
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8 + enemy.age;
    fillCircle(ctx, { x: x + Math.cos(angle) * 13, y: y + Math.sin(angle) * 13, radius: 3.5 }, spike);
  }
  fillCircle(ctx, { x, y, radius: 11 }, bodyColor(enemy, flash));
  const urgency = Math.min(1, enemy.age / MINE_FUSE_SECONDS);
  const blink = Math.sin(enemy.age * (6 + urgency * 30)) > 0;
  if (blink) fillCircle(ctx, { x, y, radius: 4 + urgency * 2 }, COLORS.mineLight);
}

export function drawEnemies(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  for (const enemy of world.enemies) {
    const flash = enemy.flash > 0;
    switch (enemy.kind) {
      case 'scout':
        drawScout(ctx, enemy, flash);
        break;
      case 'zigzag':
        drawZigzag(ctx, enemy, flash);
        break;
      case 'gunner':
        drawGunner(ctx, enemy, flash);
        break;
      case 'diver':
        drawDiver(ctx, enemy, flash);
        break;
      case 'sniper':
        drawSniper(ctx, enemy, flash);
        break;
      case 'elite':
        drawElite(ctx, enemy, flash);
        break;
      case 'shield':
        drawShield(ctx, enemy, flash);
        break;
      case 'mine':
        drawMine(ctx, enemy, flash);
        break;
    }
  }
}
