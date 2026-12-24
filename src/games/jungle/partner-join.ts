import { spawnBurst } from '../action/particles';
import { otherHero } from './heroes';
import { pushTeam, type JungleEvent, type JungleWorld } from './world';

// 짝 합류 (worklet, 19-3b): 🐾 짝 상자가 깨지면 짝이 그 자리에서 나와 따라온다.
// 코코넛 깨짐(coconut-break)과 교대(team) 양쪽에서 쓰므로 따로 둔다

// 하얀 연기
export function puff(world: JungleWorld, x: number, y: number): void {
  'worklet';
  spawnBurst(world.particles, {
    x,
    y,
    count: 8,
    colors: ['#ffffff', '#e8f5d0'],
    speed: 120,
    upward: false,
    size: 4,
    life: 0.35,
    gravity: false,
  });
}

// 혼자면 짝이 합류한다. 이미 둘이면 상자만 깨진다
export function joinPartner(world: JungleWorld, x: number, y: number, events: JungleEvent[]): void {
  'worklet';
  if (world.partner !== null) {
    events.push({ type: 'boxBreak' });
    return;
  }
  world.partner = otherHero(world.hero);
  // 짝이 상자 자리에서 나와 따라오기 시작한다
  for (let i = 0; i < world.trail.length; i++) {
    world.trail[i].x = x;
    world.trail[i].y = y;
  }
  puff(world, x, y - 15);
  events.push({ type: 'partnerJoin' });
  pushTeam(world, events);
}
