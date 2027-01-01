import { spawnBurst } from '../action/particles';
import { addShotSmoke } from './cannon-smoke';
import { addWallImpact } from './impacts';
import { GRAVITY, LAUNCH_STRAIGHT_SECONDS, MAX_FALL_SPEED, PLAYER_HEIGHT } from './physics';
import { blockHorizontal, landingTop } from './terrain';
import { bodyHalfWidth, type JungleEvent, type JungleWorld } from './world';

// 비밀의 방 출구가 다른 곳으로 이어질 때 (worklet, 2027-01-01): 절벽 옆면을 빵 뚫고 나와
// 공처럼 구르며 앞으로 멀리 날아간다. 나는 동안 닿은 적은 다 잡는다 (combat.ts의 launched)

// 화면이 밝아진 뒤 터질 때까지
const WAIT_SECONDS = 0.45;
// 내려선 뒤 봐주는 시간
const LAND_INVINCIBLE = 1;

// 절벽 속에 숨어 터지기를 기다린다 (x는 절벽 옆면)
export function startBlast(world: JungleWorld, blast: { x: number; y: number; vx: number; vy: number }): void {
  'worklet';
  const player = world.player;
  player.x = blast.x + bodyHalfWidth(world);
  player.y = blast.y;
  player.onGround = false;
  player.airTime = 1;
  player.mode = 'launched';
  player.launchTime = LAUNCH_STRAIGHT_SECONDS;
  world.blast = { ...blast, wait: WAIT_SECONDS, flying: false };
}

// 터지기 전이라 주인공이 안 보이는지
export function hidingInBlast(world: JungleWorld): boolean {
  'worklet';
  return world.blast !== null && world.blast.wait > 0;
}

function bang(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const blast = world.blast;
  if (!blast) return;
  const player = world.player;
  const middle = blast.y - PLAYER_HEIGHT / 2;
  blast.flying = true;
  player.vx = blast.vx;
  player.vy = blast.vy;
  addWallImpact(world, blast.x + 9, middle, null);
  addShotSmoke(world, blast.x, middle, Math.atan2(blast.vy, blast.vx));
  spawnBurst(world.particles, {
    x: blast.x + 4,
    y: middle,
    count: 22,
    colors: ['#a08a50', '#6e5c34', '#4a3420'],
    speed: 260,
    upward: true,
    size: 4.5,
    life: 0.7,
    gravity: true,
  });
  world.shake = Math.max(world.shake, 0.3);
  events.push({ type: 'wallBreak' });
  events.push({ type: 'cannonFire' });
}

// 날아가는 동안 한 걸음. 땅에 내려서면 보통으로
export function stepBlast(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  const blast = world.blast;
  if (!blast) return;
  if (blast.wait > 0) {
    blast.wait -= dt;
    if (blast.wait <= 0) bang(world, events);
    return;
  }
  const player = world.player;
  const half = bodyHalfWidth(world);
  player.launchTime -= dt;
  const nextX = player.x + player.vx * dt;
  const blocked = blockHorizontal(world.level.ground, nextX - half, nextX + half, player.y, player.vx);
  if (blocked !== null) {
    player.x = player.vx > 0 ? blocked - half : blocked + half;
    player.vx = 0;
  } else player.x = nextX;
  const prevBottom = player.y;
  player.vy = Math.min(MAX_FALL_SPEED, player.vy + GRAVITY * dt);
  player.y += player.vy * dt;
  if (player.vy < 0) return;
  const top = landingTop(world.level.ground, world.level.platforms, player.x - half, player.x + half, prevBottom, player.y);
  if (top === null) return;
  player.y = top;
  player.vy = 0;
  player.onGround = true;
  player.airTime = 0;
  player.mode = 'normal';
  blast.flying = false;
  world.invincible = Math.max(world.invincible, LAND_INVINCIBLE);
}
