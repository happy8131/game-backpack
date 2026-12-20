import { groundTopAt } from './ground';
import {
  CAMERA_BOTTOM_MARGIN,
  CAMERA_FOLLOW,
  CAMERA_LOOKAHEAD,
  CAMERA_PLAYER_TOP,
  CAMERA_TOP_MARGIN,
  GROUND_Y,
  RUNNER_WORLD_SIZE,
} from './physics';
import { playerCenter } from './terrain';
import type { RunnerWorld } from './world';

// 화면 위아래 따라가기 (worklet, 2026-12-17 추가): 발밑 땅이 화면의 GROUND_Y 높이에 오도록 하되,
// 앞쪽의 낮은 땅(내려가는 턱·낮은 흙기둥)과 높은 땅이 화면 안에 보이게 맞춘다. 점프 중에는 땅 기준이라 흔들리지 않는다

const SAMPLE_STEP = 20;

export function updateCamera(world: RunnerWorld, dt: number, instant: boolean): void {
  'worklet';
  const center = playerCenter(world);
  const here = groundTopAt(world.ground, center);
  if (here !== null) world.cameraBase = here;
  let lowest = world.cameraBase;
  let highest = world.cameraBase;
  for (let x = center; x <= center + CAMERA_LOOKAHEAD; x += SAMPLE_STEP) {
    const top = groundTopAt(world.ground, x);
    if (top === null) continue;
    lowest = Math.max(lowest, top);
    highest = Math.min(highest, top);
  }
  let target = world.cameraBase - GROUND_Y;
  target = Math.max(target, lowest - (RUNNER_WORLD_SIZE.height - CAMERA_BOTTOM_MARGIN));
  target = Math.min(target, highest - CAMERA_TOP_MARGIN);
  target = Math.min(target, world.player.y - CAMERA_PLAYER_TOP);
  world.camera = instant ? target : world.camera + (target - world.camera) * Math.min(1, dt * CAMERA_FOLLOW);
}
