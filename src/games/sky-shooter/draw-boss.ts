import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import type { Boss, SkyShooterWorld } from './world';

// 보스 그리기 (도형): 대포형(회색 전함), 회전형(초록 원반과 도는 가시), 쌍포형(남색 쌍포 전함), 요새(최종, 붉은 큰 전함)
// 단계가 오르면 가운데 핵이 빨갛게 빠르게 깜빡인다.

const COLORS = {
  cannon: '#5b6475',
  cannonDark: '#363c48',
  spinner: '#30a46c',
  spinnerDark: '#1d6b45',
  twin: '#3e4a9a',
  twinDark: '#232b66',
  fortress: '#8c2f39',
  fortressDark: '#4a151b',
  fortressTrim: '#d4a73a',
  core: '#ffd23f',
  coreAngry: '#ff3b3b',
  flash: '#ffffff',
};

function coreColor(boss: Boss): string {
  'worklet';
  if (boss.stage === 1) return COLORS.core;
  // 단계가 높을수록 더 빨리 깜빡인다
  return Math.floor(boss.age * (4 + boss.stage * 3)) % 2 === 0 ? COLORS.coreAngry : COLORS.core;
}

function drawCannon(ctx: DrawContext, boss: Boss, flash: boolean): void {
  'worklet';
  const { x, y } = boss;
  const body = flash ? COLORS.flash : COLORS.cannon;
  const dark = flash ? COLORS.flash : COLORS.cannonDark;
  fillPolygon(ctx, [[x - 62, y - 6], [x - 30, y - 22], [x - 30, y + 18]], dark);
  fillPolygon(ctx, [[x + 62, y - 6], [x + 30, y - 22], [x + 30, y + 18]], dark);
  fillBox(ctx, { x: x - 10, y: y + 14, width: 20, height: 22 }, dark, 4);
  fillBox(ctx, { x: x - 38, y: y - 28, width: 76, height: 48 }, body, 12);
  fillCircle(ctx, { x, y: y - 4, radius: 11 }, coreColor(boss));
}

// 도는 가시 (회전형, 요새 3단계)
function drawSpikes(ctx: DrawContext, boss: Boss, count: number, inner: number, outer: number, color: string): void {
  'worklet';
  const { x, y } = boss;
  for (let i = 0; i < count; i++) {
    const angle = boss.age * 1.5 + (i / count) * Math.PI * 2;
    const sideX = Math.cos(angle + Math.PI / 2) * 9;
    const sideY = Math.sin(angle + Math.PI / 2) * 9;
    const baseX = x + Math.cos(angle) * inner;
    const baseY = y + Math.sin(angle) * inner;
    fillPolygon(
      ctx,
      [[baseX + sideX, baseY + sideY], [x + Math.cos(angle) * outer, y + Math.sin(angle) * outer], [baseX - sideX, baseY - sideY]],
      color
    );
  }
}

function drawSpinner(ctx: DrawContext, boss: Boss, flash: boolean): void {
  'worklet';
  const { x, y } = boss;
  const dark = flash ? COLORS.flash : COLORS.spinnerDark;
  drawSpikes(ctx, boss, 8, 28, 50, dark);
  fillCircle(ctx, { x, y, radius: 34 }, flash ? COLORS.flash : COLORS.spinner);
  fillCircle(ctx, { x, y, radius: 22 }, dark);
  fillCircle(ctx, { x, y, radius: 12 }, coreColor(boss));
}

function drawTwin(ctx: DrawContext, boss: Boss, flash: boolean): void {
  'worklet';
  const { x, y } = boss;
  const body = flash ? COLORS.flash : COLORS.twin;
  const dark = flash ? COLORS.flash : COLORS.twinDark;
  for (const side of [-1, 1]) {
    const gunX = x + side * 42;
    fillBox(ctx, { x: gunX - 5, y: y + 10, width: 10, height: 24 }, dark, 3);
    fillBox(ctx, { x: gunX - 17, y: y - 18, width: 34, height: 34 }, dark, 10);
  }
  fillBox(ctx, { x: x - 34, y: y - 26, width: 68, height: 44 }, body, 14);
  fillPolygon(ctx, [[x - 14, y + 16], [x + 14, y + 16], [x, y + 30]], dark);
  fillCircle(ctx, { x, y: y - 4, radius: 10 }, coreColor(boss));
}

// 최종 보스: 넓은 날개, 양쪽 포대, 가운데 큰 핵. 3단계에서는 핵 둘레에 가시가 돈다
function drawFortress(ctx: DrawContext, boss: Boss, flash: boolean): void {
  'worklet';
  const { x, y } = boss;
  const body = flash ? COLORS.flash : COLORS.fortress;
  const dark = flash ? COLORS.flash : COLORS.fortressDark;
  const trim = flash ? COLORS.flash : COLORS.fortressTrim;
  fillPolygon(ctx, [[x - 86, y + 4], [x - 40, y - 34], [x - 40, y + 30]], dark);
  fillPolygon(ctx, [[x + 86, y + 4], [x + 40, y - 34], [x + 40, y + 30]], dark);
  for (const side of [-1, 1]) {
    const gunX = x + side * 62;
    fillBox(ctx, { x: gunX - 5, y: y + 6, width: 10, height: 30 }, dark, 3);
    fillCircle(ctx, { x: gunX, y: y - 2, radius: 15 }, trim);
  }
  fillBox(ctx, { x: x - 12, y: y + 22, width: 24, height: 24 }, dark, 4);
  fillBox(ctx, { x: x - 48, y: y - 40, width: 96, height: 70 }, body, 18);
  fillBox(ctx, { x: x - 48, y: y - 6, width: 96, height: 6 }, trim);
  if (boss.stage >= 3) drawSpikes(ctx, boss, 6, 18, 34, trim);
  fillCircle(ctx, { x, y: y - 4, radius: 16 }, coreColor(boss));
}

export function drawBoss(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  const flash = boss.flash > 0;
  switch (boss.kind) {
    case 'cannon':
      drawCannon(ctx, boss, flash);
      break;
    case 'spinner':
      drawSpinner(ctx, boss, flash);
      break;
    case 'twin':
      drawTwin(ctx, boss, flash);
      break;
    case 'fortress':
      drawFortress(ctx, boss, flash);
      break;
  }
}
