import { spawnBurst } from '../action/particles';
import { playerBox, type JungleEvent, type JungleWorld } from './world';

// GO/STOP 통 (worklet, 2027-01-02 동굴 7): 사슬에 매달린 통에 몸이 닿으면 STOP이 되어 파수꾼이 모두 잠든다.
// 시간이 다 되면 GO로 돌아가고, 그전에 다시 치면 처음부터 다시 센다

export const STOP_SECONDS = 4;
// 끝나기 전에 등이 깜빡이며 알려 주는 시간, 한 번 깜빡이는 간격
export const WARN_SECONDS = 1.5;
const TICK_SECONDS = 0.5;
// 통 몸 크기의 절반
const BARREL_HALF_W = 14;
const BARREL_HALF_H = 18;

export function updateGoStop(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  if (world.switches.length === 0) return;
  if (world.stopTime > 0) {
    const before = world.stopTime;
    world.stopTime = Math.max(0, before - dt);
    if (world.stopTime <= 0) events.push({ type: 'goAgain' });
    else if (world.stopTime < WARN_SECONDS && (before >= WARN_SECONDS || Math.ceil(before / TICK_SECONDS) !== Math.ceil(world.stopTime / TICK_SECONDS))) events.push({ type: 'stopTick' });
  }
  const body = playerBox(world);
  for (let i = 0; i < world.switches.length; i++) {
    const item = world.switches[i];
    item.time += dt;
    const touching =
      body.x < item.x + BARREL_HALF_W && body.x + body.width > item.x - BARREL_HALF_W && body.y < item.y + BARREL_HALF_H && body.y + body.height > item.y - BARREL_HALF_H;
    if (touching && !item.touching) {
      item.time = 0;
      world.stopTime = STOP_SECONDS;
      spawnBurst(world.particles, { x: item.x, y: item.y + 12, count: 8, colors: ['#ffd88a', '#ff8a5a', '#ffffff'], speed: 130, upward: false, size: 2.5, life: 0.35, gravity: false });
      events.push({ type: 'stopHit' });
    }
    item.touching = touching;
  }
}

// 쓰러졌다 다시 시작하면 GO부터, 파수꾼도 깨어 있는 채로
export function resetGoStop(world: JungleWorld): void {
  'worklet';
  world.stopTime = 0;
  for (let i = 0; i < world.switches.length; i++) {
    world.switches[i].touching = false;
    world.switches[i].time = 9;
  }
  for (let i = 0; i < world.enemies.length; i++) if (world.enemies[i].kind === 'guard') world.enemies[i].action = 0;
}
