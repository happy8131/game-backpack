import type { DrawContext } from '../action/drawing';
import { drawParticles } from '../action/particles';
import { drawProgress } from './draw-effects';
import { drawObstacles } from './draw-obstacles';
import { drawRunner } from './draw-runner';
import { drawFinish, drawGround, drawSky } from './draw-scenery';
import { SHAKE_SECONDS } from './physics';
import type { RunnerWorld } from './world';

// 흔들림 세기 (세계 단위)
const SHAKE_STRENGTH = 7;

// 러너 화면 전체를 그린다: 배경 → 결승선 → 장애물 → 사람 → 조각 → 진행 막대
export function drawRunnerWorld(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  const { canvas } = ctx;
  canvas.save();
  // 부딪힌 순간 화면이 흔들린다 (진행 막대는 흔들지 않음)
  if (world.shake > 0) {
    const strength = SHAKE_STRENGTH * (world.shake / SHAKE_SECONDS);
    canvas.translate((Math.random() - 0.5) * strength * 2, (Math.random() - 0.5) * strength * 2);
  }
  drawSky(ctx, world);
  drawGround(ctx, world);
  drawFinish(ctx, world);
  drawObstacles(ctx, world);
  drawRunner(ctx, world);
  drawParticles(ctx, world.particles);
  canvas.restore();
  drawProgress(ctx, world);
}
