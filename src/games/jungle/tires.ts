import { spawnBurst } from '../action/particles';
import { TIRE_HALF, TIRE_HIGH_SPEED, TIRE_LOW_SPEED, TIRE_PRESS_SECONDS, TIRE_TOP } from './physics';
import type { JungleEvent, JungleTire, JungleWorld } from './world';

// 고무 타이어 (worklet, 2027-01-01 동굴 6): 위에서 내려와 밟으면 살짝 튄다.
// 점프를 누른 채 밟거나, 밟기 직전·직후에 누르면 높이 튄다. 옆에서는 막지 않고 지나간다

// 바위섬은 섬 폭만큼 넓게 밟힌다
const ISLE_HALF = 30;

// 처음 밟은 바위섬: 돌가루를 떨어뜨리며 움직이기 시작한다
function startIsle(world: JungleWorld, tire: JungleTire): void {
  'worklet';
  if (!tire.isle || tire.moving) return;
  tire.moving = true;
  world.shake = Math.max(world.shake, 0.1);
  spawnBurst(world.particles, { x: tire.x, y: tire.y + 32, count: 16, colors: ['#a88a9c', '#6b5066', '#453050'], speed: 90, upward: false, size: 3, life: 0.7, gravity: true });
}

function bounceOn(world: JungleWorld, high: boolean, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  player.vy = -(high ? TIRE_HIGH_SPEED : TIRE_LOW_SPEED);
  // 손을 떼도 높이가 줄지 않고, 공중에서 또 뛰지도 않는다
  player.rising = false;
  player.airTime = 1;
  player.onGround = false;
  player.rollTime = 0;
  world.tirePress = 0;
  events.push({ type: 'tire', high });
}

export function updateTires(
  world: JungleWorld,
  dt: number,
  prevBottom: number,
  jumpPressed: boolean,
  jumpHeld: boolean,
  events: JungleEvent[]
): void {
  'worklet';
  if (world.tires.length === 0) return;
  const player = world.player;
  world.tirePress = jumpPressed ? TIRE_PRESS_SECONDS : Math.max(0, world.tirePress - dt);
  for (let i = 0; i < world.tires.length; i++) {
    const tire = world.tires[i];
    tire.time += dt;
    tire.late = Math.max(0, tire.late - dt);
    if (tire.moving) tire.x = Math.min(tire.to, tire.x + tire.speed * dt);
    if (player.mode !== 'normal') continue;
    // 살짝 튄 직후에 눌렀다
    if (tire.late > 0 && jumpPressed) {
      tire.late = 0;
      tire.time = 0;
      bounceOn(world, true, events);
      return;
    }
    const top = tire.y - TIRE_TOP;
    if (Math.abs(player.x - tire.x) > (tire.isle ? ISLE_HALF : TIRE_HALF) || prevBottom > top + 1 || player.y < top || player.y <= prevBottom) continue;
    const high = jumpHeld || world.tirePress > 0;
    player.y = top;
    startIsle(world, tire);
    tire.time = 0;
    tire.late = high ? 0 : TIRE_PRESS_SECONDS;
    bounceOn(world, high, events);
    return;
  }
}
