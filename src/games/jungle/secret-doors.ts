import { dropHeldCoconut } from './coconut-break';
import { placePlayer, type JungleEvent, type JungleWorld } from './world';

// 비밀의 방 문 (worklet, 2026-12-31 정글 맵 개편): 통나무집·동굴·나무 구멍 앞에 서서 조이스틱을 위로 밀면 들어간다.
// 동물을 탄 채로도 들어갈 수 있다. 방마다 한 번만 (시간이 끝나면 bonus-room.ts가 문 앞으로 돌려보낸다)

// 문에 들어갈 수 있는 거리
const DOOR_REACH = 18;

export function nearDoor(world: JungleWorld, index: number): boolean {
  'worklet';
  const door = world.doors[index];
  const player = world.player;
  if (world.bonusUsed[door.room] || world.bonusRoom >= 0) return false;
  return Math.abs(player.x - door.x) <= DOOR_REACH && Math.abs(player.y - door.y) < 6;
}

export function tryEnterDoor(world: JungleWorld, up: boolean, events: JungleEvent[]): void {
  'worklet';
  if (!up || world.player.mode !== 'normal' || !world.player.onGround) return;
  for (let i = 0; i < world.doors.length; i++) {
    if (!nearDoor(world, i)) continue;
    const door = world.doors[i];
    const room = world.level.bonusRooms[door.room];
    dropHeldCoconut(world, events);
    world.bonusUsed[door.room] = true;
    world.bonusRoom = door.room;
    world.bonusTime = room.seconds ?? 0;
    world.bonusReturnX = door.x;
    world.bonusReturnY = door.y;
    placePlayer(world, room.x + (room.start ?? 40));
    events.push({ type: 'bonusEnter' });
    return;
  }
}
