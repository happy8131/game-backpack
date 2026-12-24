import { drawParticles } from '../action/particles';
import type { DrawContext } from '../action/drawing';
import { drawBoxes } from './draw-boxes';
import { drawCannons } from './draw-cannons';
import { drawBalloons, drawCoconuts, drawFruits } from './draw-items';
import { drawEnemies } from './draw-enemies';
import { drawPlayer } from './draw-player';
import { drawAnimals } from './draw-rides';
import { drawScenery } from './draw-scenery';
import { drawFleers, drawPartner } from './draw-team';
import { drawFlags, drawGround } from './draw-terrain';
import { drawVines } from './draw-vines';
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
  drawVines(ctx, world);
  drawBoxes(ctx, world);
  drawFruits(ctx, world);
  drawBalloons(ctx, world);
  drawEnemies(ctx, world);
  drawAnimals(ctx, world);
  drawPartner(ctx, world);
  // 든 코코넛이 주인공 위에 보이게 주인공 다음에
  drawPlayer(ctx, world);
  drawCoconuts(ctx, world);
  // 대포는 안에 숨은 주인공을 가리게 주인공 다음에
  drawCannons(ctx, world);
  drawFleers(ctx, world);
  drawParticles(ctx, world.particles);
  ctx.canvas.restore();
}
