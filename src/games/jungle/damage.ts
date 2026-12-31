import { spawnBurst } from '../action/particles';
import { DOWN_PENALTY, DOWN_SECONDS } from './physics';
import { loseFirefly } from './firefly';
import { loseRide } from './rides';
import { swapOnHit } from './team';
import { type DownReason, type JungleEvent, type JungleWorld } from './world';

// 맞음·구덩이 (worklet). 맞으면 차례대로: 탔으면 친구만 달아남 → 둘이면 앞 주인공이 도망가고 짝이 나옴 →
// 혼자면 목숨을 하나 잃고 쓰러진다. 구덩이는 짝이 있어도 둘 다 한 번에 목숨을 잃는다. 다시 시작은 respawn.ts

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
  player.rollTime = 0;
  player.chargeTime = 0;
  player.mode = 'normal';
  player.climb = -1;
  // 구덩이는 든 것·탄 것·짝과 함께 화면 아래 끝까지 떨어진다 (2026-12-28, respawn.ts에서 움직이고 다시 시작할 때 처음대로)
  if (reason === 'pit') {
    player.vx = 0;
    player.gliding = false;
  }
  // 맞으면 위로 튕겼다 떨어지는 모습
  if (reason === 'hit') {
    player.carrying = -1;
    if (world.ride >= 0) {
      world.animals[world.ride].state = 'gone';
      world.ride = -1;
    }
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
