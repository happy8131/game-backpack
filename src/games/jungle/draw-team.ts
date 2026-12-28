import type { DrawContext } from '../action/drawing';
import { drawHero } from './draw-heroes';
import { PLAYER_HEIGHT } from './physics';
import type { JungleWorld } from './world';

// 짝과 도망가는 주인공 (코드 그림)
// 짝은 앞 주인공이 지나간 자리를 조금 늦게 따라온다 (판정 없음). 대포 안·맞아 쓰러졌을 때는 숨기고, 구덩이는 같이 떨어진다

const STILL_POSE = { swing: 0, armsUp: false, armsFront: false, gliding: false };

export function drawPartner(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  if (world.partner === null) return;
  const player = world.player;
  if (player.mode === 'cannon' || player.mode === 'launched') return;
  if (world.phase === 'failed' || (world.phase === 'down' && world.downReason === 'hit')) return;
  const spot = world.trail[0];
  const next = world.trail[1];
  const moving = Math.abs(next.x - spot.x) > 0.3;
  const swing = moving ? Math.sin(spot.x * 0.12) * 4 : 0;
  drawHero(ctx, world.partner, spot.x, spot.y, spot.facing, { swing, armsUp: false, armsFront: false, gliding: false });
}

export function drawFleers(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.fleers.length; i++) {
    const fleer = world.fleers[i];
    ctx.canvas.save();
    // 맞아서 빙글 돌며 날아간다
    ctx.canvas.rotate(fleer.time * 540 * -fleer.facing, fleer.x, fleer.y - PLAYER_HEIGHT / 2);
    drawHero(ctx, fleer.kind, fleer.x, fleer.y, -fleer.facing, STILL_POSE);
    ctx.canvas.restore();
  }
}
