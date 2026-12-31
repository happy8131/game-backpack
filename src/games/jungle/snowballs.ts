import { spawnBurst } from '../action/particles';
import { breakCoconut } from './coconut-break';
import { hurtPlayer } from './damage';
import { carryRadius } from './carry-specs';
import { FALL_LIMIT, GRAVITY } from './physics';
import { blockHorizontal, groundTopAt } from './terrain';
import { playerBox, type JungleEvent, type JungleSnowball, type JungleWorld } from './world';

// 굴러오는 큰 눈덩이 (worklet, 19-3c4): 주인공이 trigger를 지나면 언덕 위에서 생겨 커지며 왼쪽으로 굴러온다.
// 닿으면 다친다. 뛰어넘을 수 있고, 던진 코코넛이나 멧돼지 돌진에 부서진다(+100). 구덩이에 빠지거나 높은 턱에 막히면 사라진다

export const SNOWBALL_START_RADIUS = 12;
export const SNOWBALL_MAX_RADIUS = 22;
export const SNOWBALL_SPEED = 150;
const GROW_SPEED = 8;
const BREAK_POINTS = 100;

function burst(world: JungleWorld, ball: JungleSnowball, events: JungleEvent[], points: number): void {
  'worklet';
  ball.state = 'gone';
  spawnBurst(world.particles, { x: ball.x, y: ball.y - ball.r, count: 16, colors: ['#ffffff', '#e6f2ff', '#cfe3f5'], speed: 230, upward: true, size: 4.5, life: 0.6, gravity: true });
  world.score += points;
  events.push({ type: 'snowballBreak' });
}

function roll(world: JungleWorld, ball: JungleSnowball, dt: number, events: JungleEvent[]): void {
  'worklet';
  ball.r = Math.min(SNOWBALL_MAX_RADIUS, ball.r + GROW_SPEED * dt);
  const r = ball.r;
  const nextX = ball.x + ball.vx * dt;
  if (blockHorizontal(world.level.ground, nextX - r, nextX + r, ball.y, ball.vx) !== null) {
    burst(world, ball, events, 0);
    return;
  }
  ball.x = nextX;
  ball.angle += (ball.vx * dt) / r;
  const floor = groundTopAt(world.level.ground, ball.x);
  if (floor !== null && ball.y >= floor - 1 && ball.vy >= 0) {
    ball.y = floor;
    ball.vy = 0;
  } else {
    const prev = ball.y;
    ball.vy += GRAVITY * dt;
    ball.y += ball.vy * dt;
    if (floor !== null && prev <= floor + 1 && ball.y >= floor) {
      ball.y = floor;
      ball.vy = 0;
    }
  }
  if (ball.y > FALL_LIMIT + 2 * r || ball.x < -60) ball.state = 'gone';
}

// 주인공 몸과 눈덩이(원)가 닿는지
export function snowballTouches(world: JungleWorld, ball: JungleSnowball): boolean {
  'worklet';
  if (ball.state !== 'rolling') return false;
  const body = playerBox(world);
  const cy = ball.y - ball.r;
  const r = ball.r - 2;
  const nx = Math.max(body.x, Math.min(ball.x, body.x + body.width));
  const ny = Math.max(body.y, Math.min(cy, body.y + body.height));
  return (nx - ball.x) * (nx - ball.x) + (ny - cy) * (ny - cy) < r * r;
}

function hitByCoconut(world: JungleWorld, ball: JungleSnowball, events: JungleEvent[]): boolean {
  'worklet';
  const cy = ball.y - ball.r;
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state !== 'thrown') continue;
    const reach = ball.r + carryRadius(coconut.kind);
    if ((coconut.x - ball.x) * (coconut.x - ball.x) + (coconut.y - cy) * (coconut.y - cy) > reach * reach) continue;
    breakCoconut(world, coconut, events);
    return true;
  }
  return false;
}

export function updateSnowballs(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  for (let i = 0; i < world.snowballs.length; i++) {
    const ball = world.snowballs[i];
    if (ball.state === 'idle') {
      if (player.x < ball.trigger) continue;
      ball.state = 'rolling';
      ball.x = ball.homeX;
      ball.y = ball.homeY;
      ball.r = SNOWBALL_START_RADIUS;
      ball.vx = -SNOWBALL_SPEED;
      ball.vy = 0;
      events.push({ type: 'snowballRoll' });
    }
    if (ball.state !== 'rolling') continue;
    roll(world, ball, dt, events);
    if (ball.state !== 'rolling') continue;
    if (hitByCoconut(world, ball, events)) {
      burst(world, ball, events, BREAK_POINTS);
      continue;
    }
    if (world.phase !== 'running' || player.mode === 'cannon' || !snowballTouches(world, ball)) continue;
    // 멧돼지 돌진은 눈덩이를 부순다
    if (world.ride >= 0 && player.chargeTime > 0) {
      burst(world, ball, events, BREAK_POINTS);
      continue;
    }
    hurtPlayer(world, events);
  }
}

// 다시 시작할 때 눈덩이를 처음대로 (깃발 앞쪽 눈덩이는 다시 지나가면 또 굴러온다)
export function resetSnowballs(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.snowballs.length; i++) {
    const ball = world.snowballs[i];
    // 깃발보다 뒤에서 시작하는 눈덩이는 다시 굴러오지 않는다 (다시 서자마자 덮치지 않게)
    ball.state = ball.trigger < world.checkpointX ? 'gone' : 'idle';
    ball.x = ball.homeX;
    ball.y = ball.homeY;
    ball.r = 0;
    ball.vx = 0;
    ball.vy = 0;
  }
}
