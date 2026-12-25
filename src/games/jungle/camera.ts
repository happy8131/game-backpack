import { CAMERA_FOLLOW, CAMERA_LEAD, JUNGLE_WORLD_SIZE } from './physics';
import type { JungleWorld } from './world';

// 화면 옆으로 따라가기 (worklet): 주인공이 화면 왼쪽 CAMERA_LEAD쯤에 오게, 코스 양 끝 밖은 안 보이게
export function updateCamera(world: JungleWorld, dt: number, instant: boolean): void {
  'worklet';
  const width = JUNGLE_WORLD_SIZE.width;
  // 보너스 방 안에서는 방 화면에 고정
  if (world.bonusRoom >= 0) {
    world.cameraX = world.level.bonusRooms[world.bonusRoom].x;
    return;
  }
  const target = Math.max(0, Math.min(world.level.length - width, world.player.x - width * CAMERA_LEAD));
  world.cameraX = instant ? target : world.cameraX + (target - world.cameraX) * Math.min(1, dt * CAMERA_FOLLOW);
}
