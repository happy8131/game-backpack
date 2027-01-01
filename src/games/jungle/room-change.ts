import { dropHeldCoconut } from './coconut-break';
import { startBlast } from './room-blast';
import { placePlayer, type JungleEvent, type JungleWorld } from './world';

// 비밀의 방에 드나들기 (worklet, 2027-01-01): 걸어 나가는 방(exit)은 화면이 어두워졌다가 밝아지며 바뀐다.
// 시간 제한이 있는 방은 예전처럼 바로 바뀐다

// 어두워지는 시간, 밝아지는 시간
const FADE_OUT = 0.35;
const FADE_IN = 0.4;
// 공중에서 떨어져 나올 때: 밝아지는 동안 살짝 떠오르는 빠르기, 봐주는 시간
const DROP_RISE = 420;
const DROP_INVINCIBLE = 1.6;

function arrive(world: JungleWorld): void {
  'worklet';
  const index = world.fadeRoom;
  const drop = index < 0 && world.bonusRoom >= 0 ? world.level.bonusRooms[world.bonusRoom].drop : undefined;
  world.snapCamera = true;
  world.bonusRoom = index;
  world.cannonPuffs = [];
  if (index < 0) {
    if (drop) {
      placePlayer(world, drop.x, drop.y);
      world.player.onGround = false;
      world.player.airTime = 1;
      world.player.vy = -DROP_RISE;
      world.invincible = Math.max(world.invincible, DROP_INVINCIBLE);
      return;
    }
    const blast = world.fadeBlast >= 0 ? world.level.bonusRooms[world.fadeBlast].blast : undefined;
    world.fadeBlast = -1;
    placePlayer(world, blast ? blast.x + 20 : world.bonusReturnX, blast ? blast.y : world.bonusReturnY);
    if (blast) startBlast(world, blast);
    return;
  }
  const room = world.level.bonusRooms[index];
  world.bonusTime = room.seconds ?? 0;
  placePlayer(world, room.x + (room.start ?? 40));
}

// delay = 어두워지기 전에 기다리는 시간 (통에서 쏘아 올려지는 모습을 보여 준다)
export function enterRoom(world: JungleWorld, index: number, returnX: number, returnY: number, events: JungleEvent[], delay = 0): void {
  'worklet';
  dropHeldCoconut(world, events);
  world.bonusUsed[index] = true;
  world.bonusReturnX = returnX;
  world.bonusReturnY = returnY;
  world.player.chargeTime = 0;
  world.fadeRoom = index;
  events.push({ type: 'bonusEnter' });
  if (world.level.bonusRooms[index].exit === undefined) {
    arrive(world);
    return;
  }
  world.fade = 'out';
  world.fadeTime = FADE_OUT + delay;
}

// byExit = 출구로 걸어 나감 (떨어져 나온 게 아님)
export function leaveRoom(world: JungleWorld, byExit: boolean, events: JungleEvent[]): void {
  'worklet';
  world.fadeBlast = byExit && world.level.bonusRooms[world.bonusRoom].blast ? world.bonusRoom : -1;
  const walkOut = world.level.bonusRooms[world.bonusRoom].exit !== undefined;
  world.fadeRoom = -1;
  events.push({ type: 'bonusExit' });
  if (!walkOut) {
    arrive(world);
    return;
  }
  dropHeldCoconut(world, events);
  world.fade = 'out';
  world.fadeTime = FADE_OUT;
}

// 어두워지는 동안은 true: 나머지 움직임을 멈춘다
export function updateRoomChange(world: JungleWorld, dt: number): boolean {
  'worklet';
  if (world.fade === 'none') return false;
  world.fadeTime -= dt;
  if (world.fade === 'in') {
    if (world.fadeTime <= 0) world.fade = 'none';
    return false;
  }
  if (world.fadeTime <= 0) {
    arrive(world);
    world.fade = 'in';
    world.fadeTime = FADE_IN;
  }
  return true;
}

// 화면을 덮는 검정의 진하기 (0~1)
export function fadeAmount(world: JungleWorld): number {
  'worklet';
  if (world.fade === 'none') return 0;
  const k = world.fade === 'out' ? 1 - world.fadeTime / FADE_OUT : world.fadeTime / FADE_IN;
  return Math.max(0, Math.min(1, k));
}
