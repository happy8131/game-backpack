import { spawnBurst } from '../action/particles';
import { resetBoulders } from './boulders';
import { resetBoxes } from './boxes';
import { DOWN_PENALTY, DOWN_SECONDS, RESPAWN_INVINCIBLE } from './physics';
import { loseFirefly } from './firefly';
import { loseRide } from './rides';
import { resetTeam, swapOnHit } from './team';
import { placePlayer, pushTeam, type DownReason, type JungleEvent, type JungleWorld } from './world';

// 맞음·구덩이 (worklet). 맞으면 차례대로: 탔으면 친구만 달아남 → 둘이면 앞 주인공이 도망가고 짝이 나옴 →
// 혼자면 목숨을 하나 잃고 쓰러진다. 구덩이는 짝이 있어도 둘 다 한 번에 목숨을 잃는다. 잠시 뒤 마지막 깃발에서 곰 혼자 다시, 목숨이 없으면 게임 오버

// 깨지거나 던진 코코넛을 처음 자리로 돌려 둔다 (다시 할 때 꼭 필요한 코코넛이 없어지지 않게)
function resetCoconuts(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state === 'idle') continue;
    coconut.state = 'idle';
    coconut.x = coconut.homeX;
    coconut.y = coconut.homeY;
    coconut.vx = 0;
    coconut.vy = 0;
    coconut.kills = 0;
  }
}

export function downPlayer(world: JungleWorld, reason: DownReason, events: JungleEvent[]): void {
  'worklet';
  if (world.phase !== 'running') return;
  const player = world.player;
  world.phase = 'down';
  world.downReason = reason;
  world.downTime = DOWN_SECONDS;
  world.lives -= 1;
  world.hits += 1;
  world.score = Math.max(0, world.score - DOWN_PENALTY);
  world.shake = 0.3;
  player.carrying = -1;
  player.rollTime = 0;
  player.chargeTime = 0;
  player.mode = 'normal';
  if (world.ride >= 0) {
    world.animals[world.ride].state = 'gone';
    world.ride = -1;
  }
  // 맞으면 위로 튕겼다 떨어지는 모습 (구덩이는 그냥 사라짐)
  if (reason === 'hit') {
    player.vy = -420;
    player.vx = -player.facing * 60;
    spawnBurst(world.particles, {
      x: player.x,
      y: player.y - 15,
      count: 10,
      colors: ['#ffffff', '#ffd23f'],
      speed: 180,
      upward: false,
      size: 3,
      life: 0.4,
      gravity: false,
    });
  }
  events.push({ type: 'down', reason, lives: world.lives, score: world.score });
}

// 적에 맞음 (무적이면 무시)
export function hurtPlayer(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  if (world.phase !== 'running' || world.invincible > 0) return;
  // 굴러가는 바위에 올라탄 동안은 무적 (19-3c2)
  if (world.boulderRide >= 0) return;
  if (world.ride >= 0) {
    loseRide(world, events);
    return;
  }
  // 반딧불 친구가 대신 맞고 날아간다 (19-3c2)
  if (world.firefly) {
    loseFirefly(world, events);
    return;
  }
  if (world.partner !== null) {
    swapOnHit(world, events);
    return;
  }
  downPlayer(world, 'hit', events);
}

export function stepDown(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  world.downTime -= dt;
  if (world.downReason === 'hit') {
    player.vy += 1600 * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
  }
  if (world.downTime > 0) return;
  if (world.lives <= 0) {
    world.phase = 'failed';
    events.push({ type: 'fail', reason: world.downReason });
    return;
  }
  resetCoconuts(world);
  resetBoxes(world);
  resetBoulders(world);
  world.firefly = false;
  world.floatRide = -1;
  world.waves = [];
  resetTeam(world);
  placePlayer(world, world.checkpointX);
  world.invincible = RESPAWN_INVINCIBLE;
  world.phase = 'running';
  events.push({ type: 'respawn' });
  pushTeam(world, events);
}
