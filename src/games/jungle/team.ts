import { dropHeldCoconut } from './coconut-break';
import { otherHero } from './heroes';
import { puff } from './partner-join';
import { SWAP_HIT_INVINCIBLE } from './physics';
import { pushTeam, type JungleEvent, type JungleWorld } from './world';

// 두 주인공 (worklet, 19-3b): 짝이 뒤를 따라오고, 바꾸기 버튼으로 앞뒤를 바꾼다.
// 둘일 때 맞으면 맞은 쪽은 화면 밖으로 도망가고 짝이 그 자리를 채운다. 짝 상자를 들어 던져 깨면 짝이 돌아온다 (partner-join.ts)

const FLEE_SECONDS = 1.4;

// 바꾸기 버튼: 둘이 있고, 땅이나 공중에서 보통 상태일 때만 (탔거나 대포·덩굴·구르는 중엔 안 됨)
export function swapHeroes(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (world.partner === null || world.ride >= 0 || player.mode !== 'normal' || player.rollTime > 0) return;
  const front = world.hero;
  world.hero = world.partner;
  world.partner = front;
  puff(world, player.x, player.y - 15);
  events.push({ type: 'swap' });
  pushTeam(world, events);
}

// 둘일 때 맞음: 앞 주인공은 도망가고 짝이 앞으로 (하트는 그대로)
export function swapOnHit(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (world.partner === null) return;
  world.fleers.push({
    kind: world.hero,
    x: player.x,
    y: player.y,
    vx: -player.facing * 160,
    vy: -420,
    facing: player.facing,
    time: 0,
  });
  world.hero = world.partner;
  world.partner = null;
  dropHeldCoconut(world, events);
  player.rollTime = 0;
  if (player.mode === 'vine') {
    player.mode = 'normal';
    player.lastVine = player.vine;
    player.lastVineTime = 0.5;
    player.vine = -1;
    player.onGround = false;
    player.airTime = 1;
  }
  world.invincible = SWAP_HIT_INVINCIBLE;
  world.shake = 0.2;
  events.push({ type: 'swapHit' });
  pushTeam(world, events);
}

// 짝 상자를 깼다: 혼자면 짝이 나와 합류, 둘이면 그냥 깨짐
// 다시 시작할 때도 곰 혼자 (짝은 다시 짝 상자에서)
export function resetTeam(world: JungleWorld): void {
  'worklet';
  world.hero = 'bear';
  world.partner = null;
  world.fleers = [];
}

// 짝이 따라올 자리 기록 (오래된 것을 버리고 지금 자리를 넣는다)
export function recordTrail(world: JungleWorld): void {
  'worklet';
  const player = world.player;
  const oldest = world.trail.shift();
  if (oldest === undefined) return;
  oldest.x = player.x;
  oldest.y = player.y;
  oldest.facing = player.facing;
  world.trail.push(oldest);
}

// 도망가는 주인공: 위로 튀었다가 뒤로 달려 사라진다
export function updateFleers(world: JungleWorld, dt: number): void {
  'worklet';
  for (let i = world.fleers.length - 1; i >= 0; i--) {
    const fleer = world.fleers[i];
    fleer.time += dt;
    fleer.vy += 1600 * dt;
    fleer.x += fleer.vx * dt;
    fleer.y += fleer.vy * dt;
    if (fleer.time >= FLEE_SECONDS) world.fleers.splice(i, 1);
  }
}
