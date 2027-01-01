import { CAMERA_FEET_Y, CAMERA_FOLLOW, CAMERA_FOLLOW_Y, CAMERA_LEAD, JUNGLE_WORLD_SIZE } from './physics';
import type { JungleWorld } from './world';

// 싸움터 양 끝에서 문이 보이는 만큼
const ARENA_MARGIN = 18;
// 쏘는 대로 따라가는 방(follow)의 따라가는 빠르기
const ROOM_FOLLOW = 11;

// 화면 따라가기 (worklet): 옆으로는 주인공이 화면 왼쪽 CAMERA_LEAD쯤에 오게, 코스 양 끝 밖은 안 보이게.
// 위로는 코스에 ceiling이 있을 때만, 주인공이 높이 올라간 만큼 (2026-12-31)
export function updateCamera(world: JungleWorld, dt: number, instant: boolean): void {
  'worklet';
  const width = JUNGLE_WORLD_SIZE.width;
  const snap = instant || world.snapCamera;
  world.snapCamera = false;
  // 보너스 방 안에서는 방 화면에 고정, 긴 방은 방 양 끝 안에서 옆으로 따라간다
  if (world.bonusRoom >= 0) {
    const room = world.level.bonusRooms[world.bonusRoom];
    const end = room.x + (room.width ?? width) - width;
    const goal = Math.max(room.x, Math.min(end, world.player.x - width * (room.follow ? 0.5 : CAMERA_LEAD)));
    const inside = !snap && world.cameraX >= room.x;
    world.cameraX = inside ? world.cameraX + (goal - world.cameraX) * Math.min(1, dt * (room.follow ? ROOM_FOLLOW : CAMERA_FOLLOW)) : goal;
    const goalY = Math.max(room.ceiling ?? 0, Math.min(0, world.player.y - CAMERA_FEET_Y));
    world.cameraY = inside ? world.cameraY + (goalY - world.cameraY) * Math.min(1, dt * (room.follow ? ROOM_FOLLOW : CAMERA_FOLLOW_Y)) : goalY;
    return;
  }
  let lead = width * CAMERA_LEAD;
  for (let i = 0; i < world.level.lookBacks.length; i++) {
    const zone = world.level.lookBacks[i];
    if (world.player.x >= zone.from && world.player.x <= zone.to && world.player.y <= zone.y) lead += zone.shift;
  }
  let target = Math.max(0, Math.min(world.level.length - width, world.player.x - lead));
  // 정글 월드 보스 싸움: 싸움터 밖을 안 비추고, 뛰어도 위아래로 안 움직인다
  const boss = world.boss;
  const fighting = world.level.scene !== null && boss !== null && boss.state !== 'wait' && boss.state !== 'defeated';
  if (boss && fighting) target = Math.max(boss.minX - ARENA_MARGIN, Math.min(boss.maxX + ARENA_MARGIN + 22 - width, target));
  world.cameraX = snap ? target : world.cameraX + (target - world.cameraX) * Math.min(1, dt * CAMERA_FOLLOW);
  const targetY = fighting ? 0 : Math.max(world.level.ceiling, Math.min(0, world.player.y - CAMERA_FEET_Y));
  world.cameraY = snap ? targetY : world.cameraY + (targetY - world.cameraY) * Math.min(1, dt * CAMERA_FOLLOW_Y);
}
