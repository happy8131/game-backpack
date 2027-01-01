import { spawnBurst } from '../action/particles';
import { addShotSmoke } from './cannon-smoke';
import { dropHeldCoconut } from './coconut-break';
import {
  CANNON_AUTO_DELAY,
  CANNON_RADIUS,
  CANNON_REENTER_SECONDS,
  LAUNCH_SPEED,
  LAUNCH_STRAIGHT_SECONDS,
  PLAYER_HEIGHT,
} from './physics';
import { leaveRide } from './rides';
import { enterRoom } from './room-change';
import { blockHorizontal, landingTop } from './terrain';
import { bodyHalfWidth, type JungleCannon, type JungleEvent, type JungleWorld } from './world';

// 대나무 대포 (worklet, 19-3b): 닿으면 안에 숨는다.
// 자동 대포는 잠시 뒤 정해진 방향으로, 도는 대포는 ⤴를 누르는 순간 바라보는 방향으로 쏜다.
// 쏜 뒤 곧게 날며 닿은 적을 잡고, 다음 대포에 닿으면 그 대포에 들어간다. 곧게 나는 시간이 지나면 떨어진다

// 대포에 들어가는 거리 (몸 가운데와 대포 가운데 사이, 넉넉하게)
const CANNON_CATCH = CANNON_RADIUS + 14;
// 방으로 보내는 통: 쏘아 올려지는 모습을 보여 주는 시간
const ROOM_SHOT_SECONDS = 0.2;
const TWO_PI = Math.PI * 2;

// 도는 대포는 늘 돈다 (안에 없어도 보이게)
export function updateCannons(world: JungleWorld, dt: number): void {
  'worklet';
  for (let i = 0; i < world.cannons.length; i++) {
    const cannon = world.cannons[i];
    cannon.fired += dt;
    if (cannon.speed === 0) continue;
    cannon.angle += cannon.speed * dt;
    if (cannon.angle > Math.PI) cannon.angle -= TWO_PI;
    if (cannon.angle < -Math.PI) cannon.angle += TWO_PI;
  }
  const player = world.player;
  player.lastCannonTime = Math.max(0, player.lastCannonTime - dt);
}

function enterCannon(world: JungleWorld, index: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  const cannon = world.cannons[index];
  leaveRide(world, events);
  dropHeldCoconut(world, events);
  player.mode = 'cannon';
  player.cannon = index;
  player.cannonTime = 0;
  player.rollTime = 0;
  player.chargeTime = 0;
  player.momentum = 0;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  player.gliding = false;
  // 몸 가운데를 대포 가운데에
  player.x = cannon.x;
  player.y = cannon.y + PLAYER_HEIGHT / 2;
  events.push({ type: 'cannonEnter' });
}

// 비밀의 방으로 보내는 통은 한 번 쓰면 사라진다
export function cannonGone(world: JungleWorld, cannon: JungleCannon): boolean {
  'worklet';
  return cannon.room >= 0 && world.bonusUsed[cannon.room] && world.fade !== 'out';
}

// 몸이 대포에 닿았으면 들어간다 (보통·날아가는 중)
export function tryEnterCannon(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.mode !== 'normal' && player.mode !== 'launched') return;
  // 공작새를 타면 대포를 지나쳐 날아간다 (2027-01-01)
  if (world.ride >= 0 && world.animals[world.ride].kind === 'peacock') return;
  const centerY = player.y - PLAYER_HEIGHT / 2;
  for (let i = 0; i < world.cannons.length; i++) {
    if (i === player.lastCannon && player.lastCannonTime > 0) continue;
    // 날아가는 중에는 막 나온 대포에 다시 들어가지 않는다
    if (player.mode === 'launched' && i === player.lastCannon) continue;
    const cannon = world.cannons[i];
    if (cannonGone(world, cannon)) continue;
    const dx = cannon.x - player.x;
    const dy = cannon.y - centerY;
    if (dx * dx + dy * dy > CANNON_CATCH * CANNON_CATCH) continue;
    enterCannon(world, i, events);
    return;
  }
}

function fireCannon(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  const cannon = world.cannons[player.cannon];
  player.mode = 'launched';
  player.launchTime = LAUNCH_STRAIGHT_SECONDS;
  player.vx = Math.cos(cannon.angle) * LAUNCH_SPEED;
  player.vy = Math.sin(cannon.angle) * LAUNCH_SPEED;
  if (Math.abs(player.vx) > 1) player.facing = player.vx > 0 ? 1 : -1;
  player.lastCannon = player.cannon;
  player.lastCannonTime = CANNON_REENTER_SECONDS;
  player.cannon = -1;
  player.rising = false;
  player.airTime = 1;
  world.shake = 0.12;
  cannon.fired = 0;
  events.push({ type: 'cannonFire' });
  if (cannon.look === 'barrel') {
    addShotSmoke(world, cannon.x, cannon.y, cannon.angle);
    if (cannon.room >= 0) enterRoom(world, cannon.room, cannon.returnX, cannon.returnY, events, ROOM_SHOT_SECONDS);
    return;
  }
  spawnBurst(world.particles, {
    x: cannon.x + Math.cos(cannon.angle) * CANNON_RADIUS,
    y: cannon.y + Math.sin(cannon.angle) * CANNON_RADIUS,
    count: 10,
    colors: ['#ffffff', '#d9f0c0', '#a8d870'],
    speed: 180,
    upward: false,
    size: 4,
    life: 0.35,
    gravity: false,
  });
}

// 대포 안: 자동은 잠시 뒤, 도는 대포는 ⤴를 누르면 쏜다
export function stepInCannon(world: JungleWorld, dt: number, jumpPressed: boolean, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  const cannon = world.cannons[player.cannon];
  player.cannonTime += dt;
  player.x = cannon.x;
  player.y = cannon.y + PLAYER_HEIGHT / 2;
  if (cannon.kind === 'auto' ? player.cannonTime >= CANNON_AUTO_DELAY : jumpPressed && player.cannonTime > 0.1) {
    fireCannon(world, events);
  }
}

// 날아가는 중: 정해진 시간 동안 중력 없이 곧게. 벽에 부딪히거나 땅에 내려서면 멈춘다
export function stepLaunched(world: JungleWorld, dt: number): void {
  'worklet';
  const player = world.player;
  const half = bodyHalfWidth(world);
  const nextX = player.x + player.vx * dt;
  const blocked = blockHorizontal(world.level.ground, nextX - half, nextX + half, player.y, player.vx);
  if (blocked !== null) {
    player.x = player.vx > 0 ? blocked - half : blocked + half;
    player.vx = 0;
    player.mode = 'normal';
    return;
  }
  player.x = nextX;
  const prevBottom = player.y;
  player.y += player.vy * dt;
  if (player.vy >= 0) {
    const top = landingTop(world.level.ground, world.level.platforms, player.x - half, player.x + half, prevBottom, player.y);
    if (top !== null) {
      player.y = top;
      player.vy = 0;
      player.onGround = true;
      player.airTime = 0;
      player.mode = 'normal';
      return;
    }
  }
  player.launchTime -= dt;
  if (player.launchTime <= 0) {
    // 이제부터는 보통처럼 떨어진다. 옆으로 가던 빠르기는 남는다
    player.mode = 'normal';
    player.momentum = Math.abs(player.vx);
  }
}
