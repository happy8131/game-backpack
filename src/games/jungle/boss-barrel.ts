import { carryRadius } from './carry-specs';
import { breakCoconut } from './coconut-break';
import { HERO_SPECS } from './heroes';
import type { JungleEvent, JungleWorld } from './world';

// 나무통이 보스(박쥐 왕·말벌 여왕)에 맞았는지 (worklet). 맞았으면 통은 깨지고 true.
// 던진 통과, 날다람쥐가 몸 앞에 안은 통 (2027-01-01 사용자 요청: 안고 있을 때 보스가 앞에서 오면 던지지 않아도 맞는다)
export function hitBossWithBarrel(
  world: JungleWorld,
  box: { x: number; y: number; width: number; height: number },
  events: JungleEvent[]
): boolean {
  'worklet';
  const player = world.player;
  const hugging = !HERO_SPECS[world.hero].carryOverhead;
  for (let i = 0; i < world.coconuts.length; i++) {
    const barrel = world.coconuts[i];
    const held = barrel.state === 'held' && hugging && player.carrying === i;
    if (barrel.state !== 'thrown' && !held) continue;
    const r = carryRadius(barrel.kind);
    if (barrel.x + r < box.x || barrel.x - r > box.x + box.width) continue;
    if (barrel.y + r < box.y || barrel.y - r > box.y + box.height) continue;
    if (held) player.carrying = -1;
    breakCoconut(world, barrel, events);
    return true;
  }
  return false;
}
