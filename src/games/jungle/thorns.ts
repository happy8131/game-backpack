import { hurtPlayer } from './damage';
import { FALL_LIMIT, GRAVITY } from './physics';
import { blockHorizontal, groundTopAt } from './terrain';
import { playerBox, type JungleEvent, type JungleThorn, type JungleWorld } from './world';

// 가시 덩굴 공 (worklet, 19-3c4): 무적이라 밟기·구르기·코코넛·멧돼지 무엇으로도 못 잡는다. 닿으면 다친다.
// path: 정해진 두 자리 사이를 오간다. roll: 언덕 위에서 몇 초마다 생겨나 왼쪽으로 굴러 내려오다 구덩이·벽에서 사라진다

export const THORN_RADIUS = 13;
// 굴러 내려오는 공은 주인공이 이만큼 가까이 있을 때만 생겨난다
const ROLL_SPAWN_RANGE = 520;

function moveAlongPath(thorn: JungleThorn, dt: number): void {
  'worklet';
  const length = Math.max(1, Math.hypot(thorn.toX - thorn.fromX, thorn.toY - thorn.fromY));
  thorn.t += (thorn.dir * thorn.speed * dt) / length;
  if (thorn.t >= 1) {
    thorn.t = 1;
    thorn.dir = -1;
  } else if (thorn.t <= 0) {
    thorn.t = 0;
    thorn.dir = 1;
  }
  thorn.x = thorn.fromX + (thorn.toX - thorn.fromX) * thorn.t;
  thorn.y = thorn.fromY + (thorn.toY - thorn.fromY) * thorn.t;
  thorn.angle += dt * 3;
}

// 굴러 내려오는 공: y는 공 가운데
function rollDown(world: JungleWorld, thorn: JungleThorn, dt: number): void {
  'worklet';
  const r = THORN_RADIUS;
  if (!thorn.active) {
    thorn.timer -= dt;
    if (thorn.timer > 0 || Math.abs(world.player.x - thorn.fromX) > ROLL_SPAWN_RANGE) return;
    thorn.active = true;
    thorn.x = thorn.fromX;
    thorn.y = thorn.fromY - r;
    thorn.vx = -thorn.speed;
    thorn.vy = 0;
    return;
  }
  const nextX = thorn.x + thorn.vx * dt;
  // 높은 턱에 막히면 부서져 사라진다
  if (blockHorizontal(world.level.ground, nextX - r, nextX + r, thorn.y + r, thorn.vx) !== null) {
    thorn.active = false;
    thorn.timer = thorn.interval;
    return;
  }
  thorn.x = nextX;
  thorn.angle += (thorn.vx * dt) / r;
  const floor = groundTopAt(world.level.ground, thorn.x);
  if (floor !== null && thorn.y + r >= floor - 1 && thorn.vy >= 0) {
    thorn.y = floor - r;
    thorn.vy = 0;
  } else {
    thorn.vy += GRAVITY * dt;
    thorn.y += thorn.vy * dt;
    if (floor !== null && thorn.y + r > floor && thorn.y + r - thorn.vy * dt <= floor + 1) {
      thorn.y = floor - r;
      thorn.vy = 0;
    }
  }
  if (thorn.y > FALL_LIMIT || thorn.x < -60) {
    thorn.active = false;
    thorn.timer = thorn.interval;
  }
}

export function thornTouches(world: JungleWorld, thorn: JungleThorn): boolean {
  'worklet';
  if (!thorn.active) return false;
  const body = playerBox(world);
  const r = THORN_RADIUS - 2;
  const cx = Math.max(body.x, Math.min(thorn.x, body.x + body.width));
  const cy = Math.max(body.y, Math.min(thorn.y, body.y + body.height));
  return (cx - thorn.x) * (cx - thorn.x) + (cy - thorn.y) * (cy - thorn.y) < r * r;
}

export function updateThorns(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  for (let i = 0; i < world.thorns.length; i++) {
    const thorn = world.thorns[i];
    if (thorn.kind === 'path') moveAlongPath(thorn, dt);
    else rollDown(world, thorn, dt);
    if (world.phase !== 'running' || world.player.mode === 'cannon') continue;
    if (thornTouches(world, thorn)) hurtPlayer(world, events);
  }
}

// 쓰러진 동안에도 오가는 공은 움직인다 (굴러오는 공은 멈춤)
export function moveThorns(world: JungleWorld, dt: number): void {
  'worklet';
  for (let i = 0; i < world.thorns.length; i++) {
    if (world.thorns[i].kind === 'path') moveAlongPath(world.thorns[i], dt);
  }
}

// 다시 시작할 때: 굴러오던 공은 없애고 잠시 뒤 다시 생기게
export function resetThorns(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.thorns.length; i++) {
    const thorn = world.thorns[i];
    if (thorn.kind !== 'roll') continue;
    thorn.active = false;
    thorn.timer = 1.5;
  }
}
