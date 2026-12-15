import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { RUNNER_WORLD_SIZE } from './physics';
import type { RunnerWorld } from './world';

// 효과 그리기: 위쪽 진행 막대 (조각은 action/particles.ts의 drawParticles)

const PROGRESS = {
  x: 16,
  y: 14,
  height: 8,
  track: 'rgba(27, 35, 51, 0.25)',
  fill: '#30a46c',
  marker: '#3c87f7',
};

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
