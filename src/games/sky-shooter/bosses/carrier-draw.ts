import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, fillPolygon, strokeCircle, strokeLine, type DrawContext } from '../../action/drawing';
import type { Boss, BossPart } from '../world';
import { CARRIER_HANGAR_Y, CARRIER_TURRET_SIZE, carrierStage } from './carrier';
import { BOSS_FLASH_COLOR, coreColor, drawBossSprite, flashed } from './draw-shared';

// 모함형 그리기: 올리브색 항공모함, 양쪽 포대(포신이 내 비행기를 향함), 보호막 방울, 포대 조준 표시, 격납고

const COLORS = {
  body: '#5f6b3d',
  dark: '#353d20',
  deck: '#8a9460',
  turret: '#c9a227',
  turretDark: '#6b5512',
  wreck: '#2a2a2a',
  hangar: '#141414',
  hangarLight: '#ffb347',
  shield: 'rgba(110, 200, 255, 0.38)',
  shieldHit: 'rgba(220, 245, 255, 0.7)',
  shieldEdge: '#8fe0ff',
  shieldShine: 'rgba(255, 255, 255, 0.75)',
  target: '#ffd23f',
};

// 포대: 살아 있으면 포신이 내 비행기를 향하고, 부서지면 검게 그을린 자리만 남는다
function drawTurret(ctx: DrawContext, part: BossPart, target: { x: number; y: number }): void {
  'worklet';
  const { x, y } = part;
  const half = CARRIER_TURRET_SIZE / 2;
  if (part.hp <= 0) {
    fillCircle(ctx, { x, y, radius: half - 4 }, COLORS.wreck);
    fillCircle(ctx, { x: x + 4, y: y - 3, radius: 5 }, COLORS.dark);
    return;
  }
  const flash = part.flash > 0;
  const angle = Math.atan2(target.y - y, target.x - x);
  const barrel = 26;
  strokeLine(ctx, { x, y }, { x: x + Math.cos(angle) * barrel, y: y + Math.sin(angle) * barrel }, flashed(flash, COLORS.turretDark), 8);
  fillCircle(ctx, { x, y, radius: half }, flashed(flash, COLORS.turretDark));
  fillCircle(ctx, { x, y, radius: half - 5 }, flashed(flash, COLORS.turret));
}

// 몸체를 감싼 보호막 방울: 숨쉬듯 커졌다 작아지는 두꺼운 테두리, 도는 반짝임, 총알을 막으면 하얗게 번쩍인다
function drawShield(ctx: DrawContext, boss: Boss): void {
  'worklet';
  const { x } = boss;
  const cy = boss.y - 4;
  const pulse = 0.5 + Math.sin(boss.age * 5) * 0.5;
  const radius = 40 + pulse * 3;
  const hit = boss.shieldFlash > 0;
  fillCircle(ctx, { x, y: cy, radius }, hit ? COLORS.shieldHit : COLORS.shield);
  strokeCircle(ctx, { x, y: cy, radius }, hit ? BOSS_FLASH_COLOR : COLORS.shieldEdge, 3 + pulse * 1.5, 0.75 + pulse * 0.25);
  strokeCircle(ctx, { x, y: cy, radius: radius - 7 }, COLORS.shieldEdge, 1.5, 0.45);
  // 테두리를 따라 도는 반짝임 두 개
  for (let i = 0; i < 2; i++) {
    const angle = boss.age * 1.8 + i * Math.PI;
    fillCircle(ctx, { x: x + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius, radius: 4 }, COLORS.shieldShine);
  }
}

// 남은 포대를 가리키는 노란 조준 표시: 포대 둘레에서 줄었다 커지며 깜빡인다 ("여기를 쏘세요")
function drawTurretTargets(ctx: DrawContext, boss: Boss): void {
  'worklet';
  const beat = (boss.age * 2.2) % 1;
  for (const part of boss.parts) {
    if (part.hp <= 0) continue;
    const { x, y } = part;
    const radius = CARRIER_TURRET_SIZE / 2 + 14 - beat * 8;
    strokeCircle(ctx, { x, y, radius }, COLORS.target, 2.5, 1 - beat * 0.6);
    // 위아래 좌우의 짧은 눈금
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      strokeLine(ctx, { x: x + dx * (radius - 4), y: y + dy * (radius - 4) }, { x: x + dx * (radius + 5), y: y + dy * (radius + 5) }, COLORS.target, 2.5);
    }
  }
}

// 그림 모함: 그림 선체 위에 격납고 불빛, 포대, 보호막·조준 표시를 겹친다
function drawCarrierSprite(ctx: DrawContext, boss: Boss, flash: boolean, target: { x: number; y: number }, image: SkImage): void {
  'worklet';
  drawBossSprite(ctx, boss, image, flash);
  if (boss.hangarOpen > 0) {
    fillCircle(ctx, { x: boss.x - 18, y: boss.y + CARRIER_HANGAR_Y - 10, radius: 3 }, COLORS.hangarLight);
    fillCircle(ctx, { x: boss.x + 18, y: boss.y + CARRIER_HANGAR_Y - 10, radius: 3 }, COLORS.hangarLight);
  }
  for (const part of boss.parts) drawTurret(ctx, part, target);
  if (carrierStage(boss) === 1) {
    drawShield(ctx, boss);
    drawTurretTargets(ctx, boss);
  }
}

export function drawCarrier(
  ctx: DrawContext,
  boss: Boss,
  flash: boolean,
  target: { x: number; y: number },
  image: SkImage | null
): void {
  'worklet';
  if (image) {
    drawCarrierSprite(ctx, boss, flash, target, image);
    return;
  }
  const { x, y } = boss;
  const dark = flashed(flash, COLORS.dark);
  // 선체와 갑판
  fillPolygon(ctx, [[x - 88, y - 18], [x - 66, y - 34], [x + 66, y - 34], [x + 88, y - 18], [x + 66, y + 30], [x - 66, y + 30]], dark);
  fillBox(ctx, { x: x - 62, y: y - 30, width: 124, height: 54 }, flashed(flash, COLORS.body), 10);
  fillBox(ctx, { x: x - 6, y: y - 28, width: 12, height: 50 }, flashed(flash, COLORS.deck), 3);
  // 격납고: 부하를 내보낼 때 문이 열리고 불이 켜진다
  const open = boss.hangarOpen > 0;
  fillBox(ctx, { x: x - 26, y: y + CARRIER_HANGAR_Y - 16, width: 52, height: 12 }, open ? COLORS.hangar : dark, 3);
  if (open) {
    fillCircle(ctx, { x: x - 18, y: y + CARRIER_HANGAR_Y - 10, radius: 3 }, COLORS.hangarLight);
    fillCircle(ctx, { x: x + 18, y: y + CARRIER_HANGAR_Y - 10, radius: 3 }, COLORS.hangarLight);
  }
  fillCircle(ctx, { x, y: y - 6, radius: 12 }, coreColor(boss));
  for (const part of boss.parts) drawTurret(ctx, part, target);
  if (carrierStage(boss) === 1) {
    drawShield(ctx, boss);
    drawTurretTargets(ctx, boss);
  }
}
