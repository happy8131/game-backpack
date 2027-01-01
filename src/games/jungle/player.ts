import { GLIDE_FALL_SPEED, HERO_SPECS } from './heroes';
import {
  AIR_ACCEL,
  CARRY_SPEED_RATE,
  COYOTE_SECONDS,
  GRAVITY,
  GROUND_ACCEL,
  ICE_ACCEL,
  ICE_FRICTION,
  JUMP_CUT,
  JUMP_SPEED,
  MAX_FALL_SPEED,
  MOMENTUM_DECAY,
  ROLL_AIR_JUMP_SECONDS,
  ROLL_COOLDOWN,
  ROLL_SECONDS,
  CART_SPEED,
} from './physics';
import {
  CHARGE_COOLDOWN,
  CHARGE_SECONDS,
  CHARGE_SPEED,
  FLAP_SECONDS,
  FLAP_SPEED,
  FLAP_TOP_MARGIN,
  PEACOCK_FALL_SPEED,
  PEACOCK_GLIDE_SPEED,
  RIDE_SPECS,
} from './ride-specs';
import { blockHorizontal, iceUnder, landingTop, roofAt, stickToSlope, supportAt } from './terrain';
import { breakableWallAt, breakWall } from './walls';
import { bodyHalfWidth, bodyHeight, type JungleEvent, type JungleWorld } from './world';

// 주인공 움직임 (worklet): 걷기, 누르는 시간만큼 점프, 구르기(구르다 뛰기), 중력, 땅·발판에 서기, 벽에 막히기.
// 19-3b: 주인공마다 빠르기가 다르고(heroes.ts), 탔으면 동물 빠르기·점프(ride-specs.ts), 날다람쥐 활강, 멧돼지 돌진

export type JungleAction = {
  dir: -1 | 0 | 1;
  jumpPressed: boolean;
  jumpHeld: boolean;
  // 조이스틱 위아래: -1 위, 1 아래 (기둥·줄 오르내리기, 문 들어가기)
  climb: -1 | 0 | 1;
};

function approach(value: number, target: number, amount: number): number {
  'worklet';
  if (value < target) return Math.min(target, value + amount);
  return Math.max(target, value - amount);
}

// 걷는 빠르기 (탔으면 동물, 아니면 주인공. 코코넛을 들면 조금 느리게)
function walkSpeedOf(world: JungleWorld): number {
  'worklet';
  if (world.level.cart) return CART_SPEED;
  if (world.ride >= 0) return RIDE_SPECS[world.animals[world.ride].kind].walkSpeed;
  return HERO_SPECS[world.hero].walkSpeed * (world.player.carrying >= 0 ? CARRY_SPEED_RATE : 1);
}

// 구르기 시작 (땅 위에서, 쉬는 시간이 끝났을 때만, 안 탔을 때)
export function startRoll(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (world.ride >= 0) return;
  if (!player.onGround || player.rollTime > 0 || player.rollCooldown > 0 || player.carrying >= 0) return;
  player.rollTime = ROLL_SECONDS;
  events.push({ type: 'roll' });
}

// 멧돼지 돌진 시작 (땅 위에서)
export function startCharge(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (world.ride < 0 || world.animals[world.ride].kind !== 'boar') return;
  if (!player.onGround || player.chargeTime > 0 || player.rollCooldown > 0) return;
  player.chargeTime = CHARGE_SECONDS;
  events.push({ type: 'charge' });
}

function onPeacock(world: JungleWorld): boolean {
  'worklet';
  return world.ride >= 0 && world.animals[world.ride].kind === 'peacock';
}

// 공작새: 공중에서 누를 때마다 톡 떠오른다 (몇 번이든)
function flap(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  player.vy = Math.min(player.vy, -FLAP_SPEED);
  player.rising = false;
  player.flapTime = FLAP_SECONDS;
  events.push({ type: 'flap' });
}

function tryJump(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  const rolling = player.rollTime > 0;
  const canJump =
    player.onGround || player.airTime < COYOTE_SECONDS || (rolling && player.airTime < ROLL_AIR_JUMP_SECONDS);
  if (!canJump && onPeacock(world)) {
    flap(world, events);
    return;
  }
  if (!canJump || player.rising) return;
  player.vy = -(world.ride >= 0 ? RIDE_SPECS[world.animals[world.ride].kind].jumpSpeed : JUMP_SPEED);
  player.rising = world.ride >= 0 || HERO_SPECS[world.hero].holdJump;
  player.onGround = false;
  // 한 번 뛰면 다시 땅에 닿을 때까지 또 못 뛴다
  player.airTime = 1;
  if (rolling) {
    // 구르다 뛰면 구르는 빠르기가 그대로 남아 멀리 뛴다
    player.momentum = HERO_SPECS[world.hero].rollSpeed;
    player.rollTime = 0;
    player.rollCooldown = ROLL_COOLDOWN;
  }
  events.push({ type: 'jump' });
}

function moveHorizontal(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  const nextX = player.x + player.vx * dt;
  const half = bodyHalfWidth(world);
  let blocked = blockHorizontal(world.level.ground, nextX - half, nextX + half, player.y, player.vx);
  // 멧돼지 돌진 중 깨지는 벽에 막히면 벽을 부수고 계속 달린다
  if (blocked !== null && player.chargeTime > 0) {
    const wall = breakableWallAt(world, nextX - half - 1, nextX + half + 1, player.y - 20, player.y - 1);
    if (wall) {
      breakWall(world, wall, events);
      blocked = blockHorizontal(world.level.ground, nextX - half, nextX + half, player.y, player.vx);
    }
  }
  // 낮은 천장 바위의 옆면
  if (blocked === null) {
    const roof = roofAt(world.level.roofs, nextX - half, nextX + half, player.y - bodyHeight(world));
    if (roof) blocked = player.vx > 0 ? roof.x : roof.x + roof.width;
  }
  if (blocked !== null) {
    player.x = player.vx > 0 ? blocked - half : blocked + half;
    player.vx = 0;
    player.momentum = 0;
    player.chargeTime = 0;
  } else {
    player.x = nextX;
  }
  // 코스 왼쪽 끝 밖으로는 못 간다
  if (player.x < half) {
    player.x = half;
    player.vx = 0;
  }
  // 보너스 방(코스 뒤)은 방 벽이 막는다
  if (world.bonusRoom < 0 && player.x > world.level.length - half) player.x = world.level.length - half;
}

function moveVertical(world: JungleWorld, dt: number, jumpHeld: boolean): void {
  'worklet';
  const player = world.player;
  const half = bodyHalfWidth(world);
  player.gliding = false;
  if (player.onGround) player.y = stickToSlope(world.level.ground, player.x, player.y);
  if (player.onGround && !supportAt(world.level.ground, world.level.platforms, player.x - half, player.x + half, player.y)) {
    // 걸어서 끝을 벗어나면 떨어진다
    player.onGround = false;
    player.airTime = 0;
  }
  if (player.onGround) return;
  player.vy = Math.min(MAX_FALL_SPEED, player.vy + GRAVITY * dt);
  // 날다람쥐: 떨어질 때 ⤴를 누르고 있으면 천천히 내려온다
  if (HERO_SPECS[world.hero].glide && world.ride < 0 && jumpHeld && player.vy > GLIDE_FALL_SPEED && player.carrying < 0) {
    player.vy = GLIDE_FALL_SPEED;
    player.gliding = true;
  }
  if (onPeacock(world)) player.vy = Math.min(player.vy, jumpHeld ? PEACOCK_GLIDE_SPEED : PEACOCK_FALL_SPEED);
  const prevBottom = player.y;
  player.y += player.vy * dt;
  if (onPeacock(world) && player.vy < 0 && player.y < world.level.ceiling + FLAP_TOP_MARGIN) {
    player.y = Math.min(prevBottom, world.level.ceiling + FLAP_TOP_MARGIN);
    player.vy = 0;
  }
  player.airTime += dt;
  if (player.vy < 0) {
    // 낮은 천장에 머리를 부딪힌다
    const roof = roofAt(world.level.roofs, player.x - half, player.x + half, player.y - bodyHeight(world));
    if (roof) {
      player.y = Math.min(prevBottom, roof.bottom + bodyHeight(world));
      player.vy = 0;
      player.rising = false;
    }
    return;
  }
  player.rising = false;
  const top = landingTop(world.level.ground, world.level.platforms, player.x - half, player.x + half, prevBottom, player.y);
  if (top === null) return;
  player.y = top;
  player.vy = 0;
  player.onGround = true;
  player.airTime = 0;
  player.momentum = 0;
}

// 멧돼지·캥거루가 한 번 뛰는 거리 (그림 네 칸, draw-rides.ts의 GALLOP_STRIDE·HOP_STRIDE × 4)
const GALLOP_LENGTH = 72;
const HOP_LENGTH = 60;

export function stepPlayer(world: JungleWorld, dt: number, action: JungleAction, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  player.rollCooldown = Math.max(0, player.rollCooldown - dt);
  player.throwTime = Math.max(0, player.throwTime - dt);
  player.flapTime = Math.max(0, player.flapTime - dt);
  if (action.jumpPressed) tryJump(world, events);
  // 짧게 누르고 떼면 덜 높이 뛴다 (날다람쥐와 탄 동물만, 곰은 늘 같은 높이)
  if (player.rising && !action.jumpHeld && player.vy < 0) {
    player.vy *= JUMP_CUT;
    player.rising = false;
  }

  const rolling = player.rollTime > 0;
  const charging = player.chargeTime > 0;
  if (!rolling && !charging && action.dir !== 0) player.facing = action.dir;
  const walk = walkSpeedOf(world);
  if (charging) {
    player.vx = player.facing * CHARGE_SPEED;
    player.chargeTime -= dt;
    if (player.chargeTime <= 0) {
      player.chargeTime = 0;
      player.rollCooldown = CHARGE_COOLDOWN;
    }
  } else if (rolling) {
    player.vx = player.facing * HERO_SPECS[world.hero].rollSpeed;
    player.rollTime -= dt;
    if (player.rollTime <= 0) {
      player.rollTime = 0;
      player.rollCooldown = ROLL_COOLDOWN;
    }
  } else if (player.onGround && iceUnder(world.level.ground, player.x, player.y)) {
    // 얼음: 천천히 빨라지고, 손을 떼면 쭉 미끄러지다 선다 (구르기·돌진 뒤 남은 빠르기도 미끄러짐)
    player.vx = approach(player.vx, action.dir * walk, (action.dir !== 0 ? ICE_ACCEL : ICE_FRICTION) * dt);
  } else if (player.onGround) {
    player.vx = approach(player.vx, action.dir * walk, GROUND_ACCEL * dt);
  } else {
    // 공중: 구르다 뛴 빠르기는 천천히 줄어든다
    player.momentum *= Math.exp(-MOMENTUM_DECAY * dt);
    const cap = Math.max(walk, player.momentum);
    player.vx = approach(player.vx, action.dir * cap, AIR_ACCEL * dt);
  }

  moveHorizontal(world, dt, events);
  moveVertical(world, dt, action.jumpHeld);
  if (player.onGround) {
    const before = player.walkCycle;
    player.walkCycle += Math.abs(player.vx) * dt;
    // 탄 동물: 달리기 네 칸이 한 바퀴 돌 때마다 발소리 한 번 (멧돼지 다그닥, 캥거루 통)
    const kind = world.ride >= 0 ? world.animals[world.ride].kind : null;
    if (kind === 'boar' && Math.floor(player.walkCycle / GALLOP_LENGTH) !== Math.floor(before / GALLOP_LENGTH)) {
      events.push({ type: 'gallop' });
    } else if (kind === 'kangaroo' && Math.floor(player.walkCycle / HOP_LENGTH) !== Math.floor(before / HOP_LENGTH)) {
      events.push({ type: 'hop' });
    }
  }
}
