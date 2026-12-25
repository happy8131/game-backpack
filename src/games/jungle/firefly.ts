import { spawnBurst } from '../action/particles';
import { RIDE_LOST_INVINCIBLE } from './ride-specs';
import type { JungleEvent, JungleWorld } from './world';

// 반딧불 친구 (worklet, 19-3c2): 반딧불 상자를 밟아 깨면 주인공 곁을 날며 어두운 판을 넓게 비춘다.
// 한 번 대신 맞아 주고 날아가 버린다 (탈 것처럼). 쓰러져 다시 시작하면 상자도 처음대로

export function joinFirefly(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  world.firefly = true;
  events.push({ type: 'fireflyJoin' });
}

export function loseFirefly(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  world.firefly = false;
  const player = world.player;
  spawnBurst(world.particles, { x: player.x, y: player.y - 30, count: 12, colors: ['#fff59d', '#ffee58', '#ffffff'], speed: 160, upward: false, size: 3, life: 0.6, gravity: false });
  world.invincible = RIDE_LOST_INVINCIBLE;
  world.shake = 0.2;
  events.push({ type: 'fireflyLost' });
}
