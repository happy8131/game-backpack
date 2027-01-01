import type { DrawContext } from '../action/drawing';
import { flyingFromBarrel } from './cannon-smoke';
import { drawHero, drawHeroOnFours } from './draw-heroes';
import { LAUNCH_SPEED, LAUNCH_STRAIGHT_SECONDS, PLAYER_HEIGHT, ROLL_HEIGHT } from './physics';
import { hidingInBlast } from './room-blast';
import type { JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 짝과 도망가는 주인공 (2026-12-28 그림으로 바꿈)
// 짝은 앞 주인공이 지나간 자리를 조금 늦게 따라온다 (판정 없음). 대포 안·맞아 쓰러졌을 때는 숨기고, 구덩이는 같이 떨어진다

// 대포통에서 날 때 앞 주인공과 벌어지는 거리
const PARTNER_GAP = 28;
// 한 프레임에 이만큼 넘게 위아래로 움직이면 공중 동작
const AIR_STEP = 0.8;

export function drawPartner(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (world.partner === null) return;
  const player = world.player;
  if (player.mode === 'cannon' || hidingInBlast(world)) return;
  if (player.mode === 'launched') {
    // 대포통에서는 짝도 바로 뒤에서 함께 구르며 날아간다
    if (!flyingFromBarrel(world)) return;
    // 통에서 나온 뒤 난 시간 (절벽을 뚫고 나올 때는 통이 없다)
    const flown = player.lastCannon >= 0 ? world.cannons[player.lastCannon].fired : Math.max(0, LAUNCH_STRAIGHT_SECONDS - player.launchTime);
    const behind = Math.min(PARTNER_GAP, flown * LAUNCH_SPEED) / LAUNCH_SPEED;
    const y = player.y - PLAYER_HEIGHT / 2 + ROLL_HEIGHT / 2;
    drawHero(ctx, sprites, world.partner, 'roll', player.x - player.vx * behind, y - player.vy * behind, player.facing, world.time * 25 - 1);
    return;
  }
  // 매달렸을 때는 draw-cling이 함께 그린다
  if (player.mode === 'vine' || player.mode === 'climb') return;
  if (world.phase === 'failed' || (world.phase === 'down' && world.downReason === 'hit')) return;
  const spot = world.trail[0];
  const next = world.trail[1];
  const rise = next.y - spot.y;
  const moved = Math.abs(next.x - spot.x);
  // 비탈을 달릴 때는 공중 동작으로 바꾸지 않는다
  if (Math.abs(rise) > Math.max(AIR_STEP, moved * 1.1)) {
    drawHero(ctx, sprites, world.partner, rise < 0 ? 'jump' : 'fall', spot.x, spot.y, spot.facing);
    return;
  }
  drawHeroOnFours(ctx, sprites, world.partner, moved > 0.3 ? spot.x : null, spot.x, spot.y, spot.facing);
}

export function drawFleers(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.fleers.length; i++) {
    const fleer = world.fleers[i];
    // 맞아서 빙글 돌며 날아간다
    drawHero(ctx, sprites, fleer.kind, 'down', fleer.x, fleer.y, -fleer.facing, fleer.time * 3 * Math.PI * -fleer.facing);
  }
}
