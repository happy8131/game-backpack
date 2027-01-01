import { spawnBurst } from '../action/particles';
import { addWallImpact } from './impacts';
import { GATE_AWAY_X, playerBox, type CarryKind, type JungleEvent, type JungleWall, type JungleWorld } from './world';

// 깨지는 벽 (worklet, 19-3c1): 땅 조각으로 들어가 있어 서고 막힌다.
// 던진 코코넛·멧돼지 돌진·대포로 날아가는 몸에 부서진다. 보스 문(gate)은 보스를 이기면 열린다

// 문이 닫히고 열리는 빠르기 (초당)
const GATE_SHUT_RATE = 5;
const GATE_OPEN_RATE = 1.8;
// 절벽이 뚫린 모습을 보고 나서 들어가게 잠깐 기다리는 시간
const CLIFF_OPEN_SECONDS = 0.35;
const BARREL_OPEN_SECONDS = 0.6;

// by: 통·짝 상자로 뚫었으면 그 종류 (조각이 튀고, 구경할 틈을 조금 더 준다)
export function breakWall(world: JungleWorld, wall: JungleWall, events: JungleEvent[], by: CarryKind | null = null): void {
  'worklet';
  if (wall.broken) return;
  wall.broken = true;
  // 절벽 옆면은 절벽이 그대로 남고 굴만 뚫린다
  if (wall.cliff) {
    wall.openTime = by ? BARREL_OPEN_SECONDS : CLIFF_OPEN_SECONDS;
    addWallImpact(world, wall.x - 9, wall.top + wall.height - 16, by);
  } else world.level.ground[wall.piece].x = GATE_AWAY_X;
  spawnBurst(world.particles, {
    x: wall.cliff ? wall.x - 4 : wall.x + wall.width / 2,
    y: wall.top + 15,
    count: wall.cliff ? 20 : 14,
    colors: ['#8d8476', '#b8ad9c', '#5f574c'],
    speed: 220,
    upward: true,
    size: 4.5,
    life: 0.6,
    gravity: true,
  });
  world.shake = Math.max(world.shake, 0.2);
  events.push({ type: 'wallBreak' });
}

// 이 상자(left~right, top~bottom)에 닿은 부술 수 있는 벽 (없으면 null)
export function breakableWallAt(world: JungleWorld, left: number, right: number, top: number, bottom: number): JungleWall | null {
  'worklet';
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    if (wall.broken || wall.gate) continue;
    if (right < wall.x || left > wall.x + wall.width) continue;
    if (bottom < wall.top || top > wall.top + 400) continue;
    return wall;
  }
  return null;
}

// 멧돼지 돌진이나 대포로 날아가는 중에 벽에 부딪히면 부순다
export function smashWalls(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.chargeTime <= 0 && player.mode !== 'launched') return;
  const body = playerBox(world);
  const wall = breakableWallAt(world, body.x - 4, body.x + body.width + 4, body.y, body.y + body.height - 1);
  if (wall) breakWall(world, wall, events);
}

// 보스를 이기면 보스 문이 열린다
export function openGates(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    if (wall.gate && !wall.broken) breakWall(world, wall, events);
  }
}

// 싸움이 시작되면 등 뒤의 문이 쿵 닫힌다
export function shutEnterGates(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    if (!wall.enter || !wall.broken) continue;
    wall.broken = false;
    world.level.ground[wall.piece].x = wall.x;
    world.shake = Math.max(world.shake, 0.3);
  }
}

// 문 그림이 스르륵 오르내린다
export function moveGates(world: JungleWorld, dt: number): void {
  'worklet';
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    if (!wall.gate) continue;
    wall.shut = wall.broken ? Math.max(0, wall.shut - GATE_OPEN_RATE * dt) : Math.min(1, wall.shut + GATE_SHUT_RATE * dt);
  }
}

// 다시 시작할 때 보스 문은 닫고 들어가는 문은 연다 (부순 바위벽은 그대로)
export function resetGates(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    if (!wall.gate) continue;
    wall.broken = wall.enter;
    wall.shut = wall.enter ? 0 : 1;
    world.level.ground[wall.piece].x = wall.enter ? GATE_AWAY_X : wall.x;
  }
}
