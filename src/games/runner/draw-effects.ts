import { Skia } from '@shopify/react-native-skia';

import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { RUNNER_WORLD_SIZE } from './physics';
import type { RunnerWorld } from './world';

// 효과 그리기: 조각(흙먼지·색종이), 위쪽 진행 막대

const PROGRESS = {
  x: 16,
  y: 14,
  height: 8,
  track: 'rgba(27, 35, 51, 0.25)',
  fill: '#30a46c',
  marker: '#3c87f7',
};

export function drawParticles(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  for (const particle of world.particles) {
    // 수명이 줄수록 흐려진다 (색을 정한 뒤 투명도를 바꿔야 적용된다)
    ctx.paint.setColor(Skia.Color(particle.color));
    ctx.paint.setAlphaf(Math.max(0, Math.min(1, particle.life / particle.maxLife)));
    ctx.canvas.drawRect(
      Skia.XYWHRect(particle.x - particle.size / 2, particle.y - particle.size / 2, particle.size, particle.size),
      ctx.paint
    );
  }
  ctx.paint.setAlphaf(1);
}

// 결승선까지 얼마나 왔는지
export function drawProgress(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  const width = RUNNER_WORLD_SIZE.width - PROGRESS.x * 2;
  const ratio = Math.max(0, Math.min(1, world.distance / world.courseLength));
  fillBox(ctx, { x: PROGRESS.x, y: PROGRESS.y, width, height: PROGRESS.height }, PROGRESS.track, PROGRESS.height / 2);
  if (ratio > 0) {
    fillBox(ctx, { x: PROGRESS.x, y: PROGRESS.y, width: width * ratio, height: PROGRESS.height }, PROGRESS.fill, PROGRESS.height / 2);
  }
  fillCircle(ctx, { x: PROGRESS.x + width * ratio, y: PROGRESS.y + PROGRESS.height / 2, radius: 7 }, PROGRESS.marker);
}
