import { addPickup } from './pickups';
import { gainLives } from './progress';
import { playerBox, type JungleEvent, type JungleWorld } from './world';

// 금빛 동물 조각상 (worklet, 2026-12-31 사용자 결정): 코스마다 3개. 한 판에 다 모으면 목숨 +1.
// 쓰러져 다시 시작해도 모은 것은 그대로

const STATUE_WIDTH = 30;
const STATUE_HEIGHT = 32;
// 먹은 뒤 위쪽에 모은 칸을 보여 주는 시간
export const STATUE_SHOW_SECONDS = 2.6;

export function collectStatues(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  world.statueShow = Math.max(0, world.statueShow - dt);
  const body = playerBox(world);
  for (let i = 0; i < world.statues.length; i++) {
    const statue = world.statues[i];
    if (statue.taken) continue;
    if (Math.abs(statue.x - (body.x + body.width / 2)) > (STATUE_WIDTH + body.width) / 2) continue;
    if (body.y > statue.y || body.y + body.height < statue.y - STATUE_HEIGHT) continue;
    statue.taken = true;
    world.statuesTaken += 1;
    world.statueShow = STATUE_SHOW_SECONDS;
    addPickup(world, statue.x, statue.y - STATUE_HEIGHT / 2);
    events.push({ type: 'statue', count: world.statuesTaken });
    if (world.statuesTaken === world.statues.length) gainLives(world, 1, statue.x, statue.y - STATUE_HEIGHT, events);
  }
}
