import type { LevelMap } from './levels';
import { BUBBLE_WORLD_SIZE, GRAVITY, MAX_FALL_SPEED, TILE } from './physics';
import { ceilingOver, floorUnder } from './tiles';

// 발판 위를 걷고 떨어지는 몸 (해달, 꽃게, 간식 공통, worklet).
// 기준점은 발 가운데. 아래에서 뛰어오르면 발판을 통과하고, 내려오면 발판 윗면에 올라선다

export type Body = {
  x: number;
  y: number;
  vy: number;
  grounded: boolean;
  // 발판을 떠난 뒤 흐른 시간
  airTime: number;
};

// 중력으로 떨어지다가, 이번 프레임에 지나간 발판 윗면이 있으면 올라선다. 올라가는 중에는 천장 블록에만 머리가 부딪힌다
export function fallAndLand(map: LevelMap, body: Body, halfWidth: number, height: number, dt: number): void {
  'worklet';
  const left = body.x - halfWidth;
  const right = body.x + halfWidth;
  body.vy = Math.min(MAX_FALL_SPEED, body.vy + GRAVITY * dt);
  const before = body.y;
  let after = before + body.vy * dt;

  if (body.vy < 0) {
    const ceilingBottom = TILE;
    if (after - height < ceilingBottom && before - height >= ceilingBottom && ceilingOver(map, left, right)) {
      after = ceilingBottom + height;
      body.vy = 0;
    }
    body.y = after;
    body.grounded = false;
    return;
  }

  const firstRow = Math.floor(before / TILE + 1e-6);
  const lastRow = Math.floor(after / TILE);
  for (let row = Math.max(firstRow, 1); row <= lastRow; row += 1) {
    const top = row * TILE;
    if (top >= before - 1e-6 && top <= after && floorUnder(map, left, right, row)) {
      body.y = top;
      body.vy = 0;
      body.grounded = true;
      body.airTime = 0;
      return;
    }
  }
  body.y = after;
  // 서 있던 발판 끝을 벗어났으면 떨어지기 시작
  if (body.grounded && !floorUnder(map, left, right, Math.round(body.y / TILE))) body.grounded = false;
  if (!body.grounded) body.airTime += dt;
}

// 바닥 구멍으로 화면 아래까지 떨어지면 천장 위에서 다시 내려온다
export function wrapAround(body: Body, height: number): void {
  'worklet';
  const worldHeight = BUBBLE_WORLD_SIZE.height;
  if (body.y - height > worldHeight) body.y -= worldHeight + height;
}

// 발 앞쪽(dir 방향)에 발판이 이어지는지 (꽃게가 발판 끝에서 돌아설지 정할 때)
export function floorAhead(map: LevelMap, body: Body, halfWidth: number, dir: number): boolean {
  'worklet';
  const probe = body.x + dir * (halfWidth + 2);
  return floorUnder(map, probe - 1, probe + 1, Math.round(body.y / TILE));
}
