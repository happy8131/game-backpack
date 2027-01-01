import { TIRE_HALF, TIRE_HIGH_SPEED, TIRE_LOW_SPEED, TIRE_PRESS_SECONDS, TIRE_TOP } from './physics';
import type { JungleEvent, JungleWorld } from './world';

// 고무 타이어 (worklet, 2027-01-01 동굴 6): 위에서 내려와 밟으면 살짝 튄다.
// 점프를 누른 채 밟거나, 밟기 직전·직후에 누르면 높이 튄다. 옆에서는 막지 않고 지나간다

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
    if (player.mode !== 'normal') continue;
    // 살짝 튄 직후에 눌렀다
    if (tire.late > 0 && jumpPressed) {
      tire.late = 0;
      tire.time = 0;
      bounceOn(world, true, events);
      return;
    }
    const top = tire.y - TIRE_TOP;
    if (Math.abs(player.x - tire.x) > TIRE_HALF || prevBottom > top + 1 || player.y < top || player.y <= prevBottom) continue;
    const high = jumpHeld || world.tirePress > 0;
    player.y = top;
    tire.time = 0;
    tire.late = high ? 0 : TIRE_PRESS_SECONDS;
    bounceOn(world, high, events);
    return;
  }
}
