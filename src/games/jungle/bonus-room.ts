import { dropHeldCoconut } from './coconut-break';
import { groundTopAt } from './terrain';
import { placePlayer, playerBox, type JungleEvent, type JungleWorld } from './world';

// 보너스 방 (worklet, 19-3c1): 부순 벽 자리에 입구가 생기고, 걸어 들어가면 결승 뒤 따로 둔 방으로 간다.
// 정해진 시간 동안 과일·풍선을 모으고, 시간이 끝나면 벽 바로 뒤로 돌아온다. 방마다 한 번만.
// 출구가 있는 방(exit)은 시간 제한 없이 걸어서 나간다

// 입구 높이 (땅에서 위로)
export const BONUS_DOOR_HEIGHT = 36;

// 절벽 굴에서 나와 서는 자리 (절벽 앞면에서 왼쪽으로)
const CLIFF_RETURN = 34;

export function tryEnterBonus(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  if (world.bonusRoom >= 0 || world.player.mode !== 'normal') return;
  const body = playerBox(world);
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    if (!wall.broken || wall.bonus < 0 || world.bonusUsed[wall.bonus]) continue;
    if (wall.cliff) {
      // 절벽 굴: 아래 길에서 뚫린 곳에 닿으면 들어간다 (멧돼지를 탄 채로도)
      wall.openTime = Math.max(0, wall.openTime - dt);
      if (wall.openTime > 0 || !world.player.onGround) continue;
      if (body.x + body.width < wall.x - 3 || body.x > wall.x || world.player.y < wall.top + 10) continue;
    } else {
      if (world.ride >= 0) continue;
      const doorCenter = wall.x + wall.width / 2;
      if (body.x + body.width < doorCenter - 6 || body.x > doorCenter + 6) continue;
      if (!world.player.onGround) continue;
    }
    const room = world.level.bonusRooms[wall.bonus];
    dropHeldCoconut(world, events);
    world.bonusUsed[wall.bonus] = true;
    world.bonusRoom = wall.bonus;
    world.bonusTime = room.seconds ?? 0;
    world.player.chargeTime = 0;
    world.bonusReturnX = wall.cliff ? wall.x - CLIFF_RETURN : wall.x + wall.width + 24;
    world.bonusReturnY = groundTopAt(world.level.ground, world.bonusReturnX) ?? 215;
    placePlayer(world, room.x + (room.start ?? 40));
    events.push({ type: 'bonusEnter' });
    return;
  }
}

export function updateBonus(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  if (world.bonusRoom < 0) return;
  const room = world.level.bonusRooms[world.bonusRoom];
  if (room.exit !== undefined) {
    // 시간 제한 없는 방: 출구 굴에 닿으면 나간다
    const body = playerBox(world);
    if (!world.player.onGround || body.x + body.width < room.x + room.exit - 3) return;
    dropHeldCoconut(world, events);
  } else {
    world.bonusTime -= dt;
    if (world.bonusTime > 0) return;
  }
  world.bonusRoom = -1;
  world.snapCamera = true;
  placePlayer(world, world.bonusReturnX, world.bonusReturnY);
  events.push({ type: 'bonusExit' });
}
