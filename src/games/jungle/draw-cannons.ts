import { fillCircle, type DrawContext } from '../action/drawing';
import { drawFrame } from './dots';
import { CANNON_RADIUS } from './physics';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 대나무 대포 (도트 그림): 바라보는 방향으로 돌려 그린다.
// 자동 대포는 초록, 도는 대포는 노란 띠. 도는 대포 안에 있으면 날아갈 방향을 점선으로 보여 준다

const AIM_DOTS = 7;
const AIM_GAP = 26;

export function drawCannons(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const player = world.player;
  const r = CANNON_RADIUS;
  for (let i = 0; i < world.cannons.length; i++) {
    const cannon = world.cannons[i];
    const inside = player.mode === 'cannon' && player.cannon === i;
    if (inside && cannon.kind === 'rotate') {
      for (let d = 1; d <= AIM_DOTS; d++) {
        fillCircle(
          ctx,
          { x: cannon.x + Math.cos(cannon.angle) * (r + d * AIM_GAP), y: cannon.y + Math.sin(cannon.angle) * (r + d * AIM_GAP), radius: 2.5 },
          'rgba(255,255,255,0.7)'
        );
      }
    }
    // 들어 있으면 살짝 부풀었다 줄었다
    const pulse = inside ? 1 + Math.sin(world.time * 18) * 0.05 : 1;
    ctx.canvas.save();
    ctx.canvas.rotate((cannon.angle * 180) / Math.PI, cannon.x, cannon.y);
    drawFrame(ctx, sprites[cannon.kind === 'rotate' ? 'cannon-turn' : 'cannon-auto'], 0, 1, cannon.x + 2, cannon.y, { scale: pulse });
    ctx.canvas.restore();
  }
}
