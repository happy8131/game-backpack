import type { DrawContext } from '../action/drawing';
import { drawParticles } from '../action/particles';
import { drawRings } from '../action/rings';
import { drawBoss } from './bosses/draw';
import { drawBullets } from './draw-bullets';
import { drawBossWarning, drawTopBar } from './draw-effects';
import { drawEnemies } from './draw-enemies';
import { drawPlayer } from './draw-player';
import { drawSky } from './draw-scenery';
import { SHAKE_SECONDS } from './physics';
import type { SkyShooterWorld } from './world';

// 흔들림 세기 (세계 단위)
const SHAKE_STRENGTH = 7;

// 비행기 슈팅 화면 전체를 그린다: 배경 → 적 → 보스 → 내 비행기 → 총알 → 충격파 → 조각 → 경고 → 위쪽 막대
export function drawSkyShooterWorld(ctx: DrawContext, world: SkyShooterWorld): void {
  'worklet';
  const { canvas } = ctx;
  canvas.save();
  // 맞거나 보스를 깬 순간 화면이 흔들린다 (위쪽 막대는 흔들지 않음)
  if (world.shake > 0) {
    const strength = SHAKE_STRENGTH * Math.min(1, world.shake / SHAKE_SECONDS);
    canvas.translate((Math.random() - 0.5) * strength * 2, (Math.random() - 0.5) * strength * 2);
  }
  drawSky(ctx, world);
  drawEnemies(ctx, world);
  drawBoss(ctx, world);
  drawPlayer(ctx, world);
  drawBullets(ctx, world);
  drawRings(ctx, world.rings);
  drawParticles(ctx, world.particles);
  drawBossWarning(ctx, world);
  canvas.restore();
  drawTopBar(ctx, world);
}
