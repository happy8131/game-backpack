import type { DrawContext } from '../action/drawing';
import { drawParticles } from '../action/particles';
import { drawCoins } from './draw-coins';
import { drawProgress } from './draw-effects';
import { drawObstacles } from './draw-obstacles';
import { drawClouds } from './draw-clouds';
import { drawPits } from './draw-pits';
import { drawWater } from './draw-water';
import { drawRunner } from './draw-runner';
import { drawGround } from './draw-ground';
import { drawFinish, drawSky, drawWeather } from './draw-scenery';
import { SHAKE_SECONDS } from './physics';
import type { RunnerWorld } from './world';

// 흔들림 세기 (세계 단위)
const SHAKE_STRENGTH = 7;

// 러너 화면 전체를 그린다: 배경 → 땅 → 구덩이 → 물 → 결승선 → 구름 → 장애물 → 동전 → 사람 → 조각 → 날씨 → 진행 막대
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
  // 세계는 화면 위아래 따라가기만큼 옮겨 그린다 (하늘·날씨·진행 막대는 화면에 고정)
  canvas.save();
  canvas.translate(0, -world.camera);
  drawGround(ctx, world);
  drawPits(ctx, world);
  drawWater(ctx, world);
  drawFinish(ctx, world);
  drawClouds(ctx, world);
  drawObstacles(ctx, world);
  drawCoins(ctx, world);
  drawRunner(ctx, world);
  drawParticles(ctx, world.particles);
  canvas.restore();
  drawWeather(ctx, world);
  canvas.restore();
  drawProgress(ctx, world);
}
