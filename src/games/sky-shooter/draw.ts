import type { DrawContext } from '../action/drawing';
import { drawParticles } from '../action/particles';
import { drawRings } from '../action/rings';
import { drawBoss } from './bosses/draw';
import { drawBullets } from './draw-bullets';
import { drawBossWarning, drawTopBar } from './draw-effects';
import { drawEnemies } from './draw-enemies';
import { drawHud, drawSpecialFlash } from './draw-hud';
import { drawItems } from './draw-items';
import { drawPlayer } from './draw-player';
import { drawSky } from './draw-scenery';
import { SHAKE_SECONDS } from './physics';
import type { SkyShooterSprites } from './sprites';
import type { SkyShooterWorld } from './world';

// 흔들림 세기 (세계 단위)
const SHAKE_STRENGTH = 7;

// 비행기 슈팅 화면 전체를 그린다: 배경 → 적 → 보스 → 아이템 → 내 비행기 → 총알 → 충격파 → 조각 → 경고
// → 필살기 번쩍임 → 위쪽 막대·아래쪽 상태(공격 단계, 필살기 게이지)
// sprites: 내 비행기·적·보스 그림 (아직 못 불러온 그림은 도형으로 그린다)
export function drawSkyShooterWorld(ctx: DrawContext, world: SkyShooterWorld, sprites: SkyShooterSprites): void {
  'worklet';
  const { canvas } = ctx;
  canvas.save();
  // 맞거나 보스를 깬 순간 화면이 흔들린다 (위쪽 막대는 흔들지 않음)
  if (world.shake > 0) {
    const strength = SHAKE_STRENGTH * Math.min(1, world.shake / SHAKE_SECONDS);
    canvas.translate((Math.random() - 0.5) * strength * 2, (Math.random() - 0.5) * strength * 2);
  }
  drawSky(ctx, world);
  drawEnemies(ctx, world, sprites);
  drawBoss(ctx, world, sprites);
  drawItems(ctx, world);
  drawPlayer(ctx, world, sprites.player);
  drawBullets(ctx, world);
  drawRings(ctx, world.rings);
  drawParticles(ctx, world.particles);
  drawBossWarning(ctx, world);
  drawSpecialFlash(ctx, world);
  canvas.restore();
  drawTopBar(ctx, world);
  drawHud(ctx, world);
}
