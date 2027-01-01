import { HERO_SPECS } from './heroes';
import { dropHeldCoconut } from './coconut-break';
import {
  CLIMB_DOWN_SPEED,
  CLIMB_UP_SPEED,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  VINE_GRAB_DISTANCE,
  VINE_PERIOD,
  VINE_REGRAB_SECONDS,
  VINE_RELEASE_JUMP,
  VINE_RELEASE_SPEED,
  VINE_SWING,
} from './physics';
import type { JungleEvent, JungleVine, JungleWorld } from './world';

// 덩굴 (worklet, 19-3b): 혼자 흔들린다. 공중에서 손이 덩굴에 닿으면 매달리고,
// ⤴로 뛰어내린다 (◀ ▶를 누르고 있으면 그쪽, 아니면 덩굴이 흔들리는 쪽으로)

// 손 높이 (발에서 위로)
const HAND_FROM_FEET = PLAYER_HEIGHT - 4;

// 지금 덩굴 각도 (0 = 똑바로 아래, +면 끝이 오른쪽)
export function vineAngle(vine: JungleVine, time: number): number {
  'worklet';
  return VINE_SWING * Math.sin((time * Math.PI * 2) / VINE_PERIOD + vine.phase);
}

// 덩굴 끝이 움직이는 방향 (+1 오른쪽, -1 왼쪽)
function swingDirection(vine: JungleVine, time: number): 1 | -1 {
  'worklet';
  return Math.cos((time * Math.PI * 2) / VINE_PERIOD + vine.phase) >= 0 ? 1 : -1;
}

// 덩굴이 몸(조금 넓힌 상자)을 지나가는지: 지나가면 손 높이에 가장 가까운 덩굴 위 길이, 아니면 -1
// 흔들리는 덩굴을 점 하나로 맞추기는 어려워서, 덩굴 아래쪽 3/4을 촘촘히 짚어 몸 상자 안에 든 곳을 찾는다
function reachAlong(vine: JungleVine, angle: number, x: number, feetY: number): number {
  'worklet';
  const dirX = Math.sin(angle);
  const dirY = Math.cos(angle);
  const half = PLAYER_WIDTH / 2 + VINE_GRAB_DISTANCE / 2;
  const top = feetY - PLAYER_HEIGHT - VINE_GRAB_DISTANCE / 2;
  const bottom = feetY + VINE_GRAB_DISTANCE / 2;
  const handY = feetY - HAND_FROM_FEET;
  let best = -1;
  let bestGap = 1e9;
  for (let along = vine.length * 0.25; along <= vine.length; along += 4) {
    const px = vine.x + dirX * along;
    const py = vine.y + dirY * along;
    if (px < x - half || px > x + half || py < top || py > bottom) continue;
    const gap = Math.abs(py - handY);
    if (gap < bestGap) {
      bestGap = gap;
      best = along;
    }
  }
  return best;
}

// 공중에서 몸이 덩굴에 닿으면 매달린다 (안 탔을 때, 덩굴 아래쪽 3/4 어디든)
export function tryGrabVine(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.mode !== 'normal' || player.onGround || world.ride >= 0) return;
  for (let i = 0; i < world.vines.length; i++) {
    if (i === player.lastVine && player.lastVineTime > 0) continue;
    const vine = world.vines[i];
    const along = reachAlong(vine, vineAngle(vine, world.time), player.x, player.y);
    if (along < 0) continue;
    dropHeldCoconut(world, events);
    player.mode = 'vine';
    player.vine = i;
    player.vineLength = Math.min(vine.length, along);
    player.rollTime = 0;
    player.momentum = 0;
    player.gliding = false;
    player.vx = 0;
    player.vy = 0;
    events.push({ type: 'vineGrab' });
    return;
  }
}

// 매달린 동안: 덩굴을 따라 흔들린다. ⤴를 누르면 뛰어내린다
export function stepOnVine(world: JungleWorld, dt: number, dir: -1 | 0 | 1, climbY: -1 | 0 | 1, jumpPressed: boolean, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  const vine = world.vines[player.vine];
  const angle = vineAngle(vine, world.time);
  // 조이스틱 위아래로 줄을 오르내린다 (2026-12-31)
  if (climbY !== 0) {
    const move = climbY < 0 ? -CLIMB_UP_SPEED * dt : CLIMB_DOWN_SPEED * dt;
    player.vineLength = Math.max(vine.length * 0.25, Math.min(vine.length, player.vineLength + move));
    player.climbCycle += Math.abs(move);
  }
  player.x = vine.x + Math.sin(angle) * player.vineLength;
  player.y = vine.y + Math.cos(angle) * player.vineLength + HAND_FROM_FEET;
  if (dir !== 0) player.facing = dir;
  if (!jumpPressed) return;
  const out = dir !== 0 ? dir : swingDirection(vine, world.time);
  player.mode = 'normal';
  player.facing = out;
  player.vx = out * VINE_RELEASE_SPEED;
  player.vy = -VINE_RELEASE_JUMP;
  player.momentum = VINE_RELEASE_SPEED;
  player.onGround = false;
  player.rising = HERO_SPECS[world.hero].holdJump;
  player.airTime = 1;
  player.lastVine = player.vine;
  player.lastVineTime = VINE_REGRAB_SECONDS;
  player.vine = -1;
  events.push({ type: 'vineJump' });
}

// 막 놓은 덩굴을 다시 잡지 않는 시간
export function updateVineTimer(world: JungleWorld, dt: number): void {
  'worklet';
  world.player.lastVineTime = Math.max(0, world.player.lastVineTime - dt);
}
