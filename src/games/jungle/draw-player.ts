import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { PLAYER_HEIGHT, ROLL_HEIGHT } from './physics';
import type { JungleWorld } from './world';

// 주인공 아기 곰 (코드 그림, 19-3d에서 그림으로 바꿈): 걸을 때 다리가 번갈아, 구를 때는 공처럼 돈다, 들고 있으면 두 팔을 위로

const FUR = '#a8713f';
const FUR_DARK = '#7d5128';
const MUZZLE = '#f1d3a8';

function drawBall(ctx: DrawContext, x: number, y: number, spin: number): void {
  'worklet';
  const r = ROLL_HEIGHT / 2;
  const cy = y - r;
  fillCircle(ctx, { x, y: cy, radius: r }, FUR);
  // 도는 모습: 귀와 주둥이가 원을 따라 돈다
  fillCircle(ctx, { x: x + Math.cos(spin) * r * 0.7, y: cy + Math.sin(spin) * r * 0.7, radius: 3.5 }, FUR_DARK);
  fillCircle(ctx, { x: x + Math.cos(spin + 2.4) * r * 0.55, y: cy + Math.sin(spin + 2.4) * r * 0.55, radius: 4 }, MUZZLE);
}

function drawStanding(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const player = world.player;
  const x = player.x;
  const y = player.y;
  const face = player.facing;
  const moving = Math.abs(player.vx) > 10 && player.onGround;
  const swing = moving ? Math.sin(player.walkCycle * 0.12) * 4 : 0;
  const top = y - PLAYER_HEIGHT;
  // 다리 (번갈아 앞뒤로)
  fillBox(ctx, { x: x - 8 + swing, y: y - 8, width: 7, height: 8 }, FUR_DARK, 3);
  fillBox(ctx, { x: x + 1 - swing, y: y - 8, width: 7, height: 8 }, FUR_DARK, 3);
  // 몸통
  fillBox(ctx, { x: x - 10, y: top + 11, width: 20, height: 15 }, FUR, 7);
  fillCircle(ctx, { x, y: top + 19, radius: 5 }, MUZZLE);
  // 머리
  fillCircle(ctx, { x: x + face * 1, y: top + 8, radius: 9 }, FUR);
  fillCircle(ctx, { x: x - 6, y: top + 1, radius: 3.5 }, FUR_DARK);
  fillCircle(ctx, { x: x + 6, y: top + 1, radius: 3.5 }, FUR_DARK);
  fillCircle(ctx, { x: x + face * 6, y: top + 10, radius: 3.5 }, MUZZLE);
  fillCircle(ctx, { x: x + face * 8, y: top + 9, radius: 1.4 }, '#2a1a10');
  fillCircle(ctx, { x: x + face * 3, y: top + 6, radius: 1.4 }, '#2a1a10');
  // 팔: 들고 있으면 위로, 아니면 옆으로 흔들
  if (player.carrying >= 0) {
    fillBox(ctx, { x: x - 11, y: top - 2, width: 5, height: 14 }, FUR_DARK, 2.5);
    fillBox(ctx, { x: x + 6, y: top - 2, width: 5, height: 14 }, FUR_DARK, 2.5);
  } else {
    fillBox(ctx, { x: x - 13, y: top + 13 - swing * 0.5, width: 5, height: 10 }, FUR_DARK, 2.5);
    fillBox(ctx, { x: x + 8, y: top + 13 + swing * 0.5, width: 5, height: 10 }, FUR_DARK, 2.5);
  }
}

export function drawPlayer(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const player = world.player;
  // 다시 시작 직후 무적 동안 깜빡인다
  if (world.invincible > 0 && Math.floor(world.time * 12) % 2 === 0) return;
  if (world.phase === 'down' && world.downReason === 'pit') return;
  if (player.rollTime > 0) {
    drawBall(ctx, player.x, player.y, player.x / (ROLL_HEIGHT / 2));
    return;
  }
  if (world.phase === 'down') {
    // 맞아서 뒤집혀 떨어지는 모습
    ctx.canvas.save();
    ctx.canvas.rotate(180, player.x, player.y - PLAYER_HEIGHT / 2);
    drawStanding(ctx, world);
    ctx.canvas.restore();
    return;
  }
  drawStanding(ctx, world);
}
