import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, fillPolygon, strokeLine, type DrawContext } from '../../action/drawing';
import { SKY_WORLD_SIZE } from '../physics';
import type { Boss } from '../world';
import { coreColor, drawBossSprite, flashed } from './draw-shared';
import {
  LASER_FIRE_SECONDS,
  LASER_GROW_SECONDS,
  LASER_HALF_WIDTH,
  LASER_WARN_SECONDS,
  laserElapsed,
  laserOffsets,
  laserTopY,
} from './laser';

// 레이저형 그리기: 보라 전함과 분홍 수정 발사구, 경고선과 광선

const COLORS = {
  body: '#6b3fa0',
  dark: '#3a2060',
  crystal: '#ff5fd2',
  warn: '#ff4fa8',
  glow: 'rgba(255, 95, 210, 0.35)',
  beam: '#ff9be6',
  core: '#fff3fb',
};

// 경고선은 발사가 가까울수록 빨리 깜빡이고, 광선은 처음에 굵어지고 끝에 가늘어진다
export function drawLaserBeams(ctx: DrawContext, boss: Boss): void {
  'worklet';
  const elapsed = laserElapsed(boss);
  if (elapsed < 0) return;
  const top = laserTopY(boss);
  const bottom = SKY_WORLD_SIZE.height;
  for (const offset of laserOffsets(boss)) {
    const x = boss.x + offset;
    if (elapsed < LASER_WARN_SECONDS) {
      const progress = elapsed / LASER_WARN_SECONDS;
      const blink = Math.floor(elapsed * (8 + progress * 16)) % 2 === 0;
      if (blink) strokeLine(ctx, { x, y: top }, { x, y: bottom }, COLORS.warn, 1.5 + progress * 2);
      // 발사구에 빛이 모인다
      fillCircle(ctx, { x, y: top, radius: 4 + progress * 9 }, COLORS.glow);
      fillCircle(ctx, { x, y: top, radius: 2 + progress * 5 }, COLORS.core);
      continue;
    }
    const fired = elapsed - LASER_WARN_SECONDS;
    const grow = Math.min(1, fired / LASER_GROW_SECONDS);
    const fade = Math.min(1, (LASER_FIRE_SECONDS - fired) / 0.12);
    const half = LASER_HALF_WIDTH * Math.max(0.15, Math.min(grow, fade));
    // 떨리는 바깥 빛 → 광선 → 하얀 심
    const wobble = Math.sin(boss.age * 60) * 2;
    fillBox(ctx, { x: x - half - 7 - wobble, y: top, width: (half + 7 + wobble) * 2, height: bottom - top }, COLORS.glow);
    fillBox(ctx, { x: x - half, y: top, width: half * 2, height: bottom - top }, COLORS.beam);
    fillBox(ctx, { x: x - half * 0.4, y: top, width: half * 0.8, height: bottom - top }, COLORS.core);
    fillCircle(ctx, { x, y: top, radius: half + 6 }, COLORS.beam);
  }
}

// 넓은 보라 전함, 아래에 분홍 수정 발사구(1단계 가운데 1개, 2단계 양쪽 2개)
export function drawLaserBoss(ctx: DrawContext, boss: Boss, flash: boolean, image: SkImage | null): void {
  'worklet';
  drawLaserBeams(ctx, boss);
  if (image) {
    drawBossSprite(ctx, boss, image, flash);
    return;
  }
  const { x, y } = boss;
  const dark = flashed(flash, COLORS.dark);
  const crystal = flashed(flash, COLORS.crystal);
  fillPolygon(ctx, [[x - 75, y - 14], [x - 36, y - 30], [x - 36, y + 16]], dark);
  fillPolygon(ctx, [[x + 75, y - 14], [x + 36, y - 30], [x + 36, y + 16]], dark);
  fillBox(ctx, { x: x - 44, y: y - 32, width: 88, height: 50 }, flashed(flash, COLORS.body), 14);
  for (const offset of laserOffsets(boss)) {
    const gunX = x + offset;
    fillBox(ctx, { x: gunX - 11, y: y + 8, width: 22, height: 20 }, dark, 5);
    fillPolygon(ctx, [[gunX - 8, y + 24], [gunX + 8, y + 24], [gunX, y + 35]], crystal);
  }
  fillCircle(ctx, { x, y: y - 8, radius: 12 }, coreColor(boss));
}
