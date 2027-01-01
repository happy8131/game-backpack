import { HERO_SPECS } from './heroes';
import { dropHeldCoconut } from './coconut-break';
import {
  CLIMB_DOWN_SPEED,
  CLIMB_GRAB_DISTANCE,
  CLIMB_JUMP,
  CLIMB_JUMP_SPEED,
  CLIMB_REGRAB_SECONDS,
  CLIMB_UP_SPEED,
  PLAYER_HEIGHT,
  ROPE_JUMP_SPEED,
  ROPE_RETURN_RATE,
} from './physics';
import { groundTopAt } from './terrain';
import type { JungleClimb, JungleEvent, JungleWorld } from './world';

// 매달려 오르내리는 기둥·줄 (worklet, 2026-12-31 정글 맵 개편).
// 공중에서 닿으면 매달리고, 조이스틱 위아래로 오르내린다. 손을 떼면 그 자리에 멈추고, ⤴로 뛰어내린다.
// 줄(rope)은 매달린 동안 저절로 toX까지 가고, 놓으면 처음 자리로 돌아온다

// 잡는 손 높이 (발에서 위로)
const HAND_FROM_FEET = PLAYER_HEIGHT - 6;

// 매달렸을 때 발이 갈 수 있는 가장 높은 곳·낮은 곳
function highestFeet(climb: JungleClimb): number {
  'worklet';
  return climb.kind === 'rope' ? climb.top + HAND_FROM_FEET + 20 : climb.top;
}

function lowestFeet(climb: JungleClimb): number {
  'worklet';
  return climb.kind === 'rope' ? climb.bottom + 4 : climb.bottom;
}

export function updateClimbs(world: JungleWorld, dt: number): void {
  'worklet';
  const player = world.player;
  player.lastClimbTime = Math.max(0, player.lastClimbTime - dt);
  for (let i = 0; i < world.climbs.length; i++) {
    const climb = world.climbs[i];
    if (climb.kind !== 'rope' || climb.speed === 0) continue;
    const held = player.mode === 'climb' && player.climb === i;
    const target = held ? climb.toX : climb.homeX;
    const step = climb.speed * (held ? 1 : ROPE_RETURN_RATE) * dt;
    climb.x = climb.x < target ? Math.min(target, climb.x + step) : Math.max(target, climb.x - step);
  }
}

// 공중에서 기둥·줄에 닿으면 매달린다 (탔을 때는 못 한다. 들고 있으면 기둥은 못 잡고, 줄은 놓치며 잡는다)
export function tryGrabClimb(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.mode !== 'normal' || player.onGround || world.ride >= 0) return;
  const hand = player.y - HAND_FROM_FEET;
  for (let i = 0; i < world.climbs.length; i++) {
    if (i === player.lastClimb && player.lastClimbTime > 0) continue;
    const climb = world.climbs[i];
    if (Math.abs(player.x - climb.x) > CLIMB_GRAB_DISTANCE || hand < climb.top || hand > climb.bottom) continue;
    if (climb.kind !== 'rope' && player.carrying >= 0) continue;
    dropHeldCoconut(world, events);
    player.mode = 'climb';
    player.climb = i;
    player.x = climb.x;
    player.y = Math.max(highestFeet(climb), Math.min(lowestFeet(climb), player.y));
    player.rollTime = 0;
    player.momentum = 0;
    player.gliding = false;
    player.rising = false;
    player.vx = 0;
    player.vy = 0;
    events.push({ type: 'vineGrab' });
    return;
  }
}

function letGo(world: JungleWorld): void {
  'worklet';
  const player = world.player;
  player.mode = 'normal';
  player.lastClimb = player.climb;
  player.lastClimbTime = CLIMB_REGRAB_SECONDS;
  player.climb = -1;
}

// 매달린 동안. climbY: -1 위로, 1 아래로
export function stepOnClimb(
  world: JungleWorld,
  dt: number,
  dir: -1 | 0 | 1,
  climbY: -1 | 0 | 1,
  jumpPressed: boolean,
  events: JungleEvent[]
): void {
  'worklet';
  const player = world.player;
  const climb = world.climbs[player.climb];
  const move = climbY < 0 ? -CLIMB_UP_SPEED * dt : climbY > 0 ? CLIMB_DOWN_SPEED * dt : 0;
  player.x = climb.x;
  player.y += move;
  player.climbCycle += Math.abs(move);
  if (dir !== 0) player.facing = dir;
  if (jumpPressed) {
    // 줄은 바라보는 쪽으로 멀리, 기둥은 미는 쪽으로 (안 밀면 제자리에서 위로)
    const out = climb.kind === 'rope' ? player.facing : dir;
    const speed = climb.kind === 'rope' ? ROPE_JUMP_SPEED : CLIMB_JUMP_SPEED;
    letGo(world);
    player.vx = out * speed;
    player.vy = -CLIMB_JUMP;
    player.momentum = Math.abs(player.vx);
    player.onGround = false;
    player.rising = HERO_SPECS[world.hero].holdJump;
    player.airTime = 1;
    events.push({ type: 'vineJump' });
    return;
  }
  const top = highestFeet(climb);
  const bottom = lowestFeet(climb);
  if (climb.kind === 'rope') {
    player.y = Math.max(top, Math.min(bottom, player.y));
    return;
  }
  if (player.y <= top) {
    // 꼭대기: 그 위 발판에 올라선다
    player.y = top;
    letGo(world);
    player.onGround = true;
    player.airTime = 0;
  } else if (player.y >= bottom) {
    player.y = groundTopAt(world.level.ground, player.x) ?? bottom;
    letGo(world);
    player.onGround = true;
    player.airTime = 0;
  }
}

// 다시 시작할 때 줄을 처음 자리로
export function resetClimbs(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.climbs.length; i++) world.climbs[i].x = world.climbs[i].homeX;
}
