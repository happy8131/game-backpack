import { BUMP_COOLDOWN, BUMP_SPEED_RATIO, CAR_HEIGHT, CAR_WIDTH } from './physics';
import type { Car, RaceEvent, RaceWorld } from './world';

// 막혔다고 속도계에 보여 주는 시간
const BLOCKED_SHOW_SECONDS = 0.6;

// 차끼리 부딪힘 (worklet): 나란히 닿으면 옆으로 서로 밀어내고, 앞뒤로 닿으면 뒤차가 앞차 바로 뒤로 밀리며 조금 느려진다

// 앞뒤로 이보다 가까우면 나란히 닿은 것으로 본다
const SIDE_BY_SIDE = CAR_HEIGHT * 0.6;

// 두 차가 닿았으면 떼어 놓고 true
function separate(a: Car, b: Car): boolean {
  'worklet';
  const dx = b.x - a.x;
  const dd = b.d - a.d;
  if (Math.abs(dx) >= CAR_WIDTH + 2 || Math.abs(dd) >= CAR_HEIGHT) return false;
  if (Math.abs(dd) < SIDE_BY_SIDE) {
    const push = (CAR_WIDTH + 2 - Math.abs(dx)) / 2;
    const side = dx >= 0 ? 1 : -1;
    a.x -= side * push;
    b.x += side * push;
    return true;
  }
  const front = dd > 0 ? b : a;
  const rear = dd > 0 ? a : b;
  rear.d = front.d - CAR_HEIGHT;
  rear.speed = Math.min(rear.speed, front.speed * BUMP_SPEED_RATIO);
  rear.blocked = BLOCKED_SHOW_SECONDS;
  return true;
}

export function resolveContacts(world: RaceWorld, dt: number, events: RaceEvent[]): void {
  'worklet';
  world.bumpCooldown = Math.max(0, world.bumpCooldown - dt);
  if (world.phase === 'countdown') return;
  const cars: Car[] = [world.car, ...world.rivals];
  for (let i = 0; i < cars.length; i += 1) {
    for (let j = i + 1; j < cars.length; j += 1) {
      if (!separate(cars[i], cars[j])) continue;
      if (i === 0 && world.phase === 'racing' && world.bumpCooldown <= 0) {
        world.bumpCooldown = BUMP_COOLDOWN;
        events.push({ type: 'bump' });
      }
    }
  }
}
