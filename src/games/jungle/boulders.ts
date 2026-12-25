import { spawnBurst } from '../action/particles';
import { hurtPlayer } from './damage';
import { defeatEnemy } from './defeat';
import { enemyBox } from './enemies';
import { FALL_LIMIT, GRAVITY } from './physics';
import { blockHorizontal, groundTopAt } from './terrain';
import { breakableWallAt, breakWall } from './walls';
import { playerBox, type JungleBoulder, type JungleEvent, type JungleWorld } from './world';

// 굴러가는 바위 (worklet, 19-3c2): 서 있다가 위에 올라타면(또는 주인공이 trigger를 지나면) 오른쪽으로 굴러간다.
// 위에 올라타면 같이 굴러가며 무적이고, 닿은 적은 잡는다. 옆에서 닿으면 다친다.
// 깨지는 벽은 부수고 지나가고, 높은 벽에 부딪히면 부서진다. 구덩이에서는 떨어진다

export const BOULDER_RADIUS = 22;
export const BOULDER_SPEED = 175;
const RIDE_TOLERANCE = 8;
// 올라탄 주인공이 바위 가운데에서 벗어날 수 있는 거리
const RIDE_HALF = 10;

function crumble(world: JungleWorld, boulder: JungleBoulder, events: JungleEvent[]): void {
  'worklet';
  boulder.state = 'gone';
  spawnBurst(world.particles, {
    x: boulder.x,
    y: boulder.y - BOULDER_RADIUS,
    count: 16,
    colors: ['#8d8476', '#b8ad9c', '#5f574c'],
    speed: 240,
    upward: true,
    size: 5,
    life: 0.6,
    gravity: true,
  });
  world.shake = Math.max(world.shake, 0.25);
  events.push({ type: 'boulderBreak' });
}

function rollBoulder(world: JungleWorld, boulder: JungleBoulder, dt: number, events: JungleEvent[]): void {
  'worklet';
  const r = BOULDER_RADIUS;
  const nextX = boulder.x + boulder.vx * dt;
  if (blockHorizontal(world.level.ground, nextX - r, nextX + r, boulder.y, boulder.vx) !== null) {
    const wall = breakableWallAt(world, nextX - r - 1, nextX + r + 1, boulder.y - 2 * r, boulder.y - 1);
    if (!wall) {
      crumble(world, boulder, events);
      return;
    }
    breakWall(world, wall, events);
  }
  boulder.x = nextX;
  boulder.angle += (boulder.vx * dt) / r;
  const floor = groundTopAt(world.level.ground, boulder.x);
  if (floor !== null && boulder.y >= floor - 1 && boulder.vy >= 0) {
    boulder.y = floor;
    boulder.vy = 0;
  } else {
    // 땅이 없으면 떨어진다 (아래 땅에 닿으면 다시 구른다)
    const prev = boulder.y;
    boulder.vy += GRAVITY * dt;
    boulder.y += boulder.vy * dt;
    if (floor !== null && prev <= floor && boulder.y >= floor) {
      boulder.y = floor;
      boulder.vy = 0;
    }
  }
  if (boulder.y > FALL_LIMIT) {
    boulder.state = 'gone';
    return;
  }
  // 닿은 적은 잡는다
  const left = boulder.x - r;
  const top = boulder.y - 2 * r;
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.alive) continue;
    const box = enemyBox(enemy);
    if (box.x > left + 2 * r || box.x + box.width < left || box.y > boulder.y || box.y + box.height < top) continue;
    defeatEnemy(world, enemy, 1, events);
  }
}

// 주인공: 올라탄 채로 같이 가기 / 위에서 내려와 올라타기 / 옆에서 닿으면 다침
function touchPlayer(world: JungleWorld, index: number, dx: number, prevBottom: number, rolling: boolean, events: JungleEvent[]): void {
  'worklet';
  const boulder = world.boulders[index];
  const player = world.player;
  const top = boulder.y - 2 * BOULDER_RADIUS;
  if (world.boulderRide === index) {
    // 뛰어오르면 내린다
    if (player.vy < 0) {
      world.boulderRide = -1;
      return;
    }
    // 바위와 같이 가고, 걸어도 바위 위에서 떨어지지 않는다 (내리려면 뛴다)
    player.x = Math.max(boulder.x - RIDE_HALF, Math.min(boulder.x + RIDE_HALF, player.x + dx));
    player.y = top;
    player.vy = 0;
    player.onGround = true;
    player.airTime = 0;
    player.rising = false;
    return;
  }
  if (player.mode !== 'normal' || world.ride >= 0) return;
  const near = Math.abs(player.x - boulder.x) < BOULDER_RADIUS + 6;
  if (near && player.vy >= 0 && prevBottom <= top + RIDE_TOLERANCE && player.y >= top - 2) {
    world.boulderRide = index;
    player.y = top;
    player.vy = 0;
    player.onGround = true;
    player.airTime = 0;
    return;
  }
  const body = playerBox(world);
  const hit = body.x < boulder.x + BOULDER_RADIUS - 4 && body.x + body.width > boulder.x - BOULDER_RADIUS + 4 && body.y + body.height > top + 6 && body.y < boulder.y;
  // 서 있는 바위는 닿아도 괜찮다
  if (hit && rolling) hurtPlayer(world, events);
}

export function updateBoulders(world: JungleWorld, dt: number, prevBottom: number, events: JungleEvent[]): void {
  'worklet';
  for (let i = 0; i < world.boulders.length; i++) {
    const boulder = world.boulders[i];
    if (boulder.state === 'gone') {
      if (world.boulderRide === i) world.boulderRide = -1;
      continue;
    }
    if (boulder.state === 'idle') {
      if (world.player.x > boulder.trigger || world.boulderRide === i) {
        boulder.state = 'rolling';
        boulder.vx = BOULDER_SPEED;
        events.push({ type: 'boulderRoll' });
      } else {
        touchPlayer(world, i, 0, prevBottom, false, events);
        continue;
      }
    }
    const beforeX = boulder.x;
    rollBoulder(world, boulder, dt, events);
    if ((boulder.state as string) === 'gone') {
      if (world.boulderRide === i) world.boulderRide = -1;
      continue;
    }
    if (world.phase === 'running') touchPlayer(world, i, boulder.x - beforeX, prevBottom, true, events);
  }
}

// 다시 시작할 때 바위를 제자리로
export function resetBoulders(world: JungleWorld): void {
  'worklet';
  world.boulderRide = -1;
  for (let i = 0; i < world.boulders.length; i++) {
    const boulder = world.boulders[i];
    boulder.state = 'idle';
    boulder.x = boulder.homeX;
    boulder.y = boulder.homeY;
    boulder.vx = 0;
    boulder.vy = 0;
    boulder.angle = 0;
  }
}
