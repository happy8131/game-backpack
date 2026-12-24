import { drawParticles } from '../action/particles';
import type { DrawContext } from '../action/drawing';
import { drawCoconuts, drawFruits } from './draw-items';
import { drawEnemies } from './draw-enemies';
import { drawPlayer } from './draw-player';
import { drawScenery } from './draw-scenery';
import { drawFlags, drawGround } from './draw-terrain';
import type { JungleWorld } from './world';

// 정글 모험 그리기 (worklet): 배경은 화면 기준, 나머지는 화면을 cameraX만큼 옮겨 코스 좌표로 그린다
export function drawJungleWorld(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  drawScenery(ctx, world.cameraX);
  const shake = world.shake > 0 ? Math.sin(world.time * 80) * 3 * world.shake * 3 : 0;
  ctx.canvas.save();
  ctx.canvas.translate(-world.cameraX + shake, 0);
  drawGround(ctx, world);
  drawFlags(ctx, world);
  drawFruits(ctx, world);
  drawEnemies(ctx, world);
  // 든 코코넛이 머리 위에 보이게 주인공 다음에
  drawPlayer(ctx, world);
  drawCoconuts(ctx, world);
  drawParticles(ctx, world.particles);
  ctx.canvas.restore();
}
