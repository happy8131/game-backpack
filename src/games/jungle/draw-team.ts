import type { DrawContext } from '../action/drawing';
import { drawHero, heroWalkBob, heroWalkPose } from './draw-heroes';
import type { HeroPoseName, JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 짝과 도망가는 주인공 (2026-12-28 그림으로 바꿈)
// 짝은 앞 주인공이 지나간 자리를 조금 늦게 따라온다 (판정 없음). 대포 안·맞아 쓰러졌을 때는 숨기고, 구덩이는 같이 떨어진다

// 한 프레임에 이만큼 넘게 위아래로 움직이면 공중 동작
const AIR_STEP = 0.8;

export function drawPartner(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (world.partner === null) return;
  const player = world.player;
  if (player.mode === 'cannon' || player.mode === 'launched') return;
  if (world.phase === 'failed' || (world.phase === 'down' && world.downReason === 'hit')) return;
  const spot = world.trail[0];
  const next = world.trail[1];
  const rise = next.y - spot.y;
  let pose: HeroPoseName = 'idle';
  let bob = 0;
  if (rise < -AIR_STEP) pose = 'jump';
  else if (rise > AIR_STEP) pose = 'fall';
  else if (Math.abs(next.x - spot.x) > 0.3) {
    pose = heroWalkPose(world.partner, spot.x, false);
    bob = heroWalkBob(world.partner, spot.x);
  }
  drawHero(ctx, sprites, world.partner, pose, spot.x, spot.y - bob, spot.facing);
}

export function drawFleers(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.fleers.length; i++) {
    const fleer = world.fleers[i];
    // 맞아서 빙글 돌며 날아간다
    drawHero(ctx, sprites, fleer.kind, 'down', fleer.x, fleer.y, -fleer.facing, fleer.time * 3 * Math.PI * -fleer.facing);
  }
}
