import { dropHeldCoconut } from './coconut-break';
import { placePlayer, playerBox, type JungleEvent, type JungleWorld } from './world';

// 보너스 방 (worklet, 19-3c1): 부순 벽 자리에 입구가 생기고, 걸어 들어가면 결승 뒤 따로 둔 방으로 간다.
// 정해진 시간 동안 과일·풍선을 모으고, 시간이 끝나면 벽 바로 뒤로 돌아온다. 방마다 한 번만

// 입구 높이 (땅에서 위로)
export const BONUS_DOOR_HEIGHT = 36;

export function tryEnterBonus(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  if (world.bonusRoom >= 0 || world.ride >= 0 || world.player.mode !== 'normal') return;
  const body = playerBox(world);
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    if (!wall.broken || wall.bonus < 0 || world.bonusUsed[wall.bonus]) continue;
    const doorCenter = wall.x + wall.width / 2;
    if (body.x + body.width < doorCenter - 6 || body.x > doorCenter + 6) continue;
    if (!world.player.onGround) continue;
    const room = world.level.bonusRooms[wall.bonus];
    dropHeldCoconut(world, events);
    world.bonusUsed[wall.bonus] = true;
    world.bonusRoom = wall.bonus;
    world.bonusTime = room.seconds;
    world.bonusWall = i;
    placePlayer(world, room.x + 40);
    events.push({ type: 'bonusEnter' });
    return;
  }
}

export function updateBonus(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  if (world.bonusRoom < 0) return;
  world.bonusTime -= dt;
  if (world.bonusTime > 0) return;
  const wall = world.walls[world.bonusWall];
  world.bonusRoom = -1;
  placePlayer(world, wall.x + wall.width + 24);
  events.push({ type: 'bonusExit' });
}
