import { spawnBurst } from '../action/particles';
import { DOWN_PENALTY, DOWN_SECONDS, RESPAWN_INVINCIBLE } from './physics';
import { placePlayer, type DownReason, type JungleEvent, type JungleWorld } from './world';

// 맞음·구덩이 (worklet): 하트를 하나 잃고 쓰러진다. 잠시 뒤 마지막 깃발에서 다시, 하트가 없으면 실패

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
  world.hearts -= 1;
  world.hits += 1;
  world.score = Math.max(0, world.score - DOWN_PENALTY);
  world.shake = 0.3;
  player.carrying = -1;
  player.rollTime = 0;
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
  events.push({ type: 'down', reason, hearts: world.hearts, score: world.score });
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
  if (world.hearts <= 0) {
    world.phase = 'failed';
    events.push({ type: 'fail', reason: world.downReason });
    return;
  }
  resetCoconuts(world);
  placePlayer(world, world.checkpointX);
  world.invincible = RESPAWN_INVINCIBLE;
  world.phase = 'running';
  events.push({ type: 'respawn' });
}
