import { floorAhead, fallAndLand, wrapAround } from './body';
import type { Enemy } from './enemies';
import type { LevelMap } from './levels';
import { ANGRY_SPEED_SCALE, BUBBLE_WORLD_SIZE, CRAB_HEIGHT, CRAB_JUMP_SPEED, CRAB_SPEED, CRAB_WIDTH, TILE } from './physics';
import type { Otter } from './world';

// 꽃게 (worklet): 발판 위를 걷다가 벽에서 돌아서고, 발판 끝에서는 반쯤 돌아서고 반쯤 떨어진다.
// 해달이 위층에 있으면 가끔 뛰어올라 발판을 통과해 올라간다. 기준점은 발 가운데
const CRAB_HALF = CRAB_WIDTH / 2;
const MIN_X = TILE + CRAB_HALF;
const MAX_X = BUBBLE_WORLD_SIZE.width - TILE - CRAB_HALF;

export function moveCrab(map: LevelMap, crab: Enemy, otter: Otter, dt: number): void {
  'worklet';
  const speed = CRAB_SPEED * (crab.angry ? ANGRY_SPEED_SCALE : 1);
  crab.phase += dt * (crab.angry ? 14 : 9);
  crab.jumpTimer -= dt;
  if (crab.grounded) {
    // 발판 끝에 오면 한 번만 정한다: 반은 돌아서고 반은 그대로 걸어 떨어진다
    if (floorAhead(map, crab, CRAB_HALF, crab.dir)) {
      crab.edge = 0;
    } else if (crab.edge === 0) {
      crab.edge = Math.random() < 0.5 ? -1 : 1;
      if (crab.edge < 0) crab.dir = -crab.dir;
    }
    if (crab.jumpTimer <= 0 && otter.y < crab.y - TILE * 2 && Math.abs(otter.x - crab.x) < TILE * 5) {
      crab.vy = -CRAB_JUMP_SPEED;
      crab.grounded = false;
      crab.jumpTimer = 2.5 + Math.random() * 2;
    }
  }
  crab.x += crab.dir * speed * dt;
  if (crab.x <= MIN_X || crab.x >= MAX_X) {
    crab.x = Math.min(MAX_X, Math.max(MIN_X, crab.x));
    crab.dir = -crab.dir;
  }
  crab.vx = crab.dir * speed;
  fallAndLand(map, crab, CRAB_HALF, CRAB_HEIGHT, dt);
  wrapAround(crab, CRAB_HEIGHT);
}

export function crabBox(crab: Enemy): { x: number; y: number; width: number; height: number } {
  'worklet';
  return { x: crab.x - CRAB_HALF, y: crab.y - CRAB_HEIGHT, width: CRAB_WIDTH, height: CRAB_HEIGHT };
}
