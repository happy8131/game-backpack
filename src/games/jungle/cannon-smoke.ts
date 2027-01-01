import { PLAYER_HEIGHT } from './physics';
import type { JungleWorld } from './world';

// 대포통 연기 (worklet, 2027-01-01): 쏠 때 입구에서 뭉게뭉게, 날아간 자리에 점점이. 그림은 draw-cannon-smoke.ts

// 쏜 연기가 다 사라지는 시간, 남은 조각이 사라지는 시간
export const SHOT_SECONDS = 0.72;
export const TRAIL_SECONDS = 0.42;
const TRAIL_GAP = 0.055;
// 통 가운데에서 입구까지
const MUZZLE = 19.5;

export function addShotSmoke(world: JungleWorld, x: number, y: number, angle: number): void {
  'worklet';
  world.cannonPuffs.push({ kind: 'shot', x: x + Math.cos(angle) * MUZZLE, y: y + Math.sin(angle) * MUZZLE, angle, time: 0 });
  world.trailTime = TRAIL_GAP;
}

// 대포통에서 쏘여 날아가는 중인지 (대나무 대포는 아님). 절벽을 뚫고 날아갈 때도
export function flyingFromBarrel(world: JungleWorld): boolean {
  'worklet';
  const player = world.player;
  if (world.blast !== null && world.blast.flying) return player.mode === 'launched';
  return player.mode === 'launched' && player.lastCannon >= 0 && world.cannons[player.lastCannon].look === 'barrel';
}

export function updateCannonSmoke(world: JungleWorld, dt: number): void {
  'worklet';
  for (let i = world.cannonPuffs.length - 1; i >= 0; i--) {
    const puff = world.cannonPuffs[i];
    puff.time += dt;
    if (puff.time >= (puff.kind === 'shot' ? SHOT_SECONDS : TRAIL_SECONDS)) world.cannonPuffs.splice(i, 1);
  }
  if (!flyingFromBarrel(world)) return;
  world.trailTime -= dt;
  if (world.trailTime > 0) return;
  world.trailTime += TRAIL_GAP;
  world.cannonPuffs.push({ kind: 'trail', x: world.player.x, y: world.player.y - PLAYER_HEIGHT / 2, angle: 0, time: 0 });
}
