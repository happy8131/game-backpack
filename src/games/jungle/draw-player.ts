import type { DrawContext } from '../action/drawing';
import { drawHero, heroWalkBob, heroWalkPose } from './draw-heroes';
import { drawRide, type RideMotion } from './draw-rides';
import { PLAYER_HEIGHT, ROLL_HEIGHT } from './physics';
import { RIDE_SEAT, type RideKind } from './ride-specs';
import { drawPoseSprite } from './sprite-poses';
import type { HeroPoseName, JungleSprites } from './sprites';
import type { JungleWorld } from './world';

// 앞에서 조종하는 주인공 (2026-12-28 그림으로 바꿈): 지금 상태에 맞는 동작 그림을 고른다
// 구를 때는 공처럼 돈다, 탔으면 동물 등 위에, 대포 안에서는 안 보인다

// 땅에서 발이 아주 잠깐 떨어진 동안(턱을 내려갈 때)은 공중 동작으로 바꾸지 않는다
const AIR_POSE_DELAY = 0.06;
// 탈 때 엉덩이가 등에 살짝 묻히는 깊이, 등에서 뒤로 물러난 자리
const SEAT_SINK = 5;
const SEAT_BACK = 9;
// 동물을 크게 그려서 등이 더 높다
const SEAT_RAISE: Record<RideKind, number> = { boar: 6, kangaroo: 6 };
// 광산 수레 안에 앉는 높이
const CART_SEAT = 7;

function currentPose(world: JungleWorld): HeroPoseName {
  'worklet';
  const player = world.player;
  if (player.mode === 'vine') return 'vine';
  if (player.throwTime > 0) return 'throw';
  const carrying = player.carrying >= 0;
  const inAir = !player.onGround && player.airTime > AIR_POSE_DELAY;
  if (inAir) return carrying ? 'carry' : player.vy < 0 ? 'jump' : 'fall';
  if (Math.abs(player.vx) > 10) return heroWalkPose(world.hero, player.walkCycle, carrying);
  return carrying ? 'carry' : 'idle';
}

function drawRiding(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const player = world.player;
  const animal = world.animals[world.ride];
  let motion: RideMotion = 'still';
  if (player.chargeTime > 0) motion = 'charge';
  else if (!player.onGround && player.airTime > AIR_POSE_DELAY) motion = 'air';
  else if (Math.abs(player.vx) > 10) motion = 'moving';
  drawRide(ctx, sprites, animal.kind, player.x, player.y, player.facing, player.walkCycle, motion);
  drawHero(ctx, sprites, world.hero, 'ride', player.x - player.facing * SEAT_BACK, player.y - RIDE_SEAT - SEAT_RAISE[animal.kind] + SEAT_SINK, player.facing);
}

function drawBody(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const player = world.player;
  if (world.ride >= 0) {
    drawRiding(ctx, world, sprites);
    return;
  }
  if (player.rollTime > 0) {
    drawHero(ctx, sprites, world.hero, 'roll', player.x, player.y, player.facing, player.x / (ROLL_HEIGHT / 2));
    return;
  }
  if (player.mode === 'launched') {
    // 대포로 날아갈 때는 공처럼 빙글빙글
    const y = player.y - PLAYER_HEIGHT / 2 + ROLL_HEIGHT / 2;
    drawHero(ctx, sprites, world.hero, 'roll', player.x, y, player.facing, world.time * 25);
    return;
  }
  if (world.level.cart && player.mode === 'normal') {
    drawHero(ctx, sprites, world.hero, 'ride', player.x, player.y - CART_SEAT, player.facing);
    return;
  }
  if (player.gliding && world.hero === 'squirrel') {
    drawPoseSprite(ctx, sprites, 'squirrel-glide', player.x, player.y, player.facing);
    return;
  }
  const pose = currentPose(world);
  // 물건을 들었을 때는 손과 물건이 어긋나지 않게 몸을 올리지 않는다
  const walking = pose === 'walk1' || pose === 'walk2' || pose === 'walk3' || pose === 'walk4';
  const bob = walking ? heroWalkBob(world.hero, player.walkCycle) : 0;
  drawHero(ctx, sprites, world.hero, pose, player.x, player.y - bob, player.facing);
}

export function drawPlayer(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  const player = world.player;
  if (player.mode === 'cannon') return;
  // 다시 시작 직후·교대 직후 무적 동안 깜빡인다
  if (world.invincible > 0 && Math.floor(world.time * 12) % 2 === 0) return;
  // 쓰러진 뒤 목숨이 다 떨어져 실패(failed)로 넘어가도 쓰러진 모습 그대로.
  // 물·구덩이는 화면 밖까지 떨어지는 모습을 그리고, 실패로 넘어가면 안 그린다
  const fallen = world.phase === 'down' || world.phase === 'failed';
  if (world.phase === 'failed' && world.downReason === 'pit') return;
  if (fallen && (world.downReason === 'hit' || world.ride < 0)) {
    // 맞아서 나가떨어지거나 구덩이로 허우적대며 떨어지는 모습
    drawHero(ctx, sprites, world.hero, 'down', player.x, player.y, player.facing);
    return;
  }
  drawBody(ctx, world, sprites);
}
