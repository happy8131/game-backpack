import { spawnBurst } from '../action/particles';
import { playerBox, type JungleEvent, type JungleWall, type JungleWorld } from './world';

// 깨지는 벽 (worklet, 19-3c1): 땅 조각으로 들어가 있어 서고 막힌다.
// 던진 코코넛·멧돼지 돌진·대포로 날아가는 몸에 부서진다. 보스 문(gate)은 보스를 이기면 열린다

// 부서진 땅 조각은 코스 밖 멀리로 치운다
const GONE_X = -100000;

export function breakWall(world: JungleWorld, wall: JungleWall, events: JungleEvent[]): void {
  'worklet';
  if (wall.broken) return;
  wall.broken = true;
  world.level.ground[wall.piece].x = GONE_X;
  spawnBurst(world.particles, {
    x: wall.x + wall.width / 2,
    y: wall.top + 15,
    count: 14,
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

// 다시 시작할 때 보스 문만 닫는다 (부순 바위벽은 그대로)
export function resetGates(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.walls.length; i++) {
    const wall = world.walls[i];
    if (!wall.gate || !wall.broken) continue;
    wall.broken = false;
    world.level.ground[wall.piece].x = wall.x;
  }
}
