import { fillCircle, type DrawContext } from '../action/drawing';
import { cannonGone } from './cannons';
import { DOT, drawCell, drawFrame } from './dots';
import { CANNON_AUTO_DELAY, CANNON_RADIUS } from './physics';
import type { JungleSprites } from './sprites';
import type { JungleCannon, JungleWorld } from './world';

// 대나무 대포 (도트 그림): 바라보는 방향으로 돌려 그린다.
// 자동 대포는 초록, 도는 대포는 노란 띠. 도는 대포 안에 있으면 날아갈 방향을 점선으로 보여 준다

const AIM_DOTS = 7;
const AIM_GAP = 26;

// 금빛 발바닥 대포통: 가로 32방향(빛은 늘 왼쪽 위), 세로 보통·부풀기·눌림·늘어남. 쏘면 뒤로 밀렸다 돌아온다
const BARREL_CELL = 92;
const BARREL_TURNS = 32;
const RECOIL_SECONDS = 0.28;
const RECOIL = 7;

function drawBarrelCannon(ctx: DrawContext, sprites: JungleSprites, cannon: JungleCannon, insideTime: number): void {
  'worklet';
  const turn = ((Math.round((cannon.angle / (Math.PI * 2)) * BARREL_TURNS) % BARREL_TURNS) + BARREL_TURNS) % BARREL_TURNS;
  const wait = insideTime / CANNON_AUTO_DELAY;
  let row = 0;
  if (insideTime >= 0) row = wait < 0.28 ? 1 : wait > 0.72 ? 2 : 0;
  else if (cannon.fired < RECOIL_SECONDS / 2) row = 3;
  const back = cannon.fired < RECOIL_SECONDS ? (-RECOIL * (1 - cannon.fired / RECOIL_SECONDS)) / DOT : 0;
  const half = BARREL_CELL / 2 / DOT;
  ctx.paint.setAntiAlias(false);
  drawCell(ctx, sprites['barrel-cannon'], turn * BARREL_CELL, row * BARREL_CELL, BARREL_CELL, BARREL_CELL, cannon.x + Math.cos(cannon.angle) * back - half, cannon.y + Math.sin(cannon.angle) * back - half);
  ctx.paint.setAntiAlias(true);
}

export function drawCannons(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const player = world.player;
  const r = CANNON_RADIUS;
  for (let i = 0; i < world.cannons.length; i++) {
    const cannon = world.cannons[i];
    if (cannonGone(world, cannon)) continue;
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
    if (cannon.look === 'barrel') {
      drawBarrelCannon(ctx, sprites, cannon, inside ? player.cannonTime : -1);
      continue;
    }
    // 들어 있으면 살짝 부풀었다 줄었다
    const pulse = inside ? 1 + Math.sin(world.time * 18) * 0.05 : 1;
    ctx.canvas.save();
    ctx.canvas.rotate((cannon.angle * 180) / Math.PI, cannon.x, cannon.y);
    drawFrame(ctx, sprites[cannon.kind === 'rotate' ? 'cannon-turn' : 'cannon-auto'], 0, 1, cannon.x + 2, cannon.y, { scale: pulse });
    ctx.canvas.restore();
  }
}
