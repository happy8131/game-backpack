import { spawnBurst } from '../action/particles';
import { breakCoconut } from './coconut-break';
import { hurtPlayer } from './damage';
import { COCONUT_RADIUS, STOMP_BOUNCE, STOMP_BOUNCE_HELD, STOMP_TOLERANCE } from './physics';
import { openGates } from './walls';
import { playerBox, type JungleBoss, type JungleEvent, type JungleWorld } from './world';

// 보스 큰 박쥐 왕 (worklet, 19-3c2, 동굴 월드 10스테이지)
// 천장에 매달려 기다리다 → 위에서 날며 주인공을 따라옴 ↔ 활 모양으로 덮쳐 내려옴(낮게 지나가니 뛰어넘거나 코코넛을 던진다).
// 던진 코코넛에 맞으면 땅에 떨어져 어지러워하고, 그때만 밟혀서 3번 밟으면 쓰러진다. 날 때 닿으면 다친다(위에서 밟으면 튕기기만).
// 싸움터 코코넛이 다 깨지면 잠시 뒤 제자리에 다시 생긴다

export const BAT_BOSS_WIDTH = 56;
export const BAT_BOSS_HEIGHT = 30;
const FLY_Y = 82;
const FLY_SECONDS = 1.8;
const FLY_SPEED = 150;
// 덮치는 빠르기 (체력이 줄수록 빨라진다), 주인공을 지나 더 가는 거리
const SWOOP_SPEED = 170;
const SWOOP_SPEED_STEP = 35;
const SWOOP_PAST = 120;
const STUN_SECONDS = 2.6;
const HURT_SECONDS = 0.9;
const RISE_SPEED = 160;
const SUPPLY_SECONDS = 1.2;
const BOSS_POINTS = 1000;

// 몸 상자 (가운데 기준). 쓰러졌거나 매달려 있으면 null
export function batBossBox(boss: JungleBoss): { x: number; y: number; width: number; height: number } | null {
  'worklet';
  if (boss.state === 'wait' || boss.state === 'defeated') return null;
  return { x: boss.x - BAT_BOSS_WIDTH / 2, y: boss.y - BAT_BOSS_HEIGHT / 2, width: BAT_BOSS_WIDTH, height: BAT_BOSS_HEIGHT };
}

function setState(boss: JungleBoss, state: JungleBoss['state']): void {
  'worklet';
  boss.state = state;
  boss.time = 0;
}

// 덮치기: 지금 주인공 자리(crossX)에서 가장 낮고, 지나서 조금 더 간 뒤 끝난다
function startSwoop(world: JungleWorld, boss: JungleBoss, events: JungleEvent[]): void {
  'worklet';
  setState(boss, 'swoop');
  const dir = world.player.x >= boss.x ? 1 : -1;
  boss.fromX = boss.x;
  boss.fromY = boss.y;
  boss.crossX = world.player.x;
  boss.targetX = Math.max(boss.minX + 30, Math.min(boss.maxX - 30, boss.crossX + dir * SWOOP_PAST));
  boss.facing = dir;
  boss.vx = dir * (SWOOP_SPEED + (boss.maxHp - boss.hp) * SWOOP_SPEED_STEP);
  events.push({ type: 'batSwoop' });
}

// 덮치는 높이: 시작 → crossX에서 가장 낮게 → 끝에서 다시 날던 높이
function swoopHeight(boss: JungleBoss): number {
  'worklet';
  const low = boss.groundY - 26;
  const toCross = boss.crossX - boss.fromX;
  if (Math.abs(toCross) > 1 && Math.sign(boss.x - boss.crossX) !== Math.sign(boss.vx)) {
    const u = Math.min(1, Math.max(0, (boss.x - boss.fromX) / toCross));
    return boss.fromY + (low - boss.fromY) * Math.sin((u * Math.PI) / 2);
  }
  const rest = boss.targetX - boss.crossX;
  const u = Math.abs(rest) > 1 ? Math.min(1, Math.max(0, (boss.x - boss.crossX) / rest)) : 1;
  return low + (FLY_Y - low) * (1 - Math.cos((u * Math.PI) / 2));
}

function moveBoss(world: JungleWorld, boss: JungleBoss, dt: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  boss.time += dt;
  switch (boss.state) {
    case 'wait':
      if (player.x > boss.minX + 20) {
        setState(boss, 'fly');
        events.push({ type: 'bossAppear' });
      }
      return;
    case 'fly': {
      // 주인공 위쪽 조금 옆을 따라 날며 오르내린다
      const goal = Math.max(boss.minX + 40, Math.min(boss.maxX - 40, player.x - boss.facing * 90));
      const dx = goal - boss.x;
      boss.x += Math.sign(dx) * Math.min(Math.abs(dx), FLY_SPEED * dt);
      const flyY = FLY_Y + Math.sin(boss.time * 4) * 8;
      boss.y += Math.sign(flyY - boss.y) * Math.min(Math.abs(flyY - boss.y), RISE_SPEED * dt);
      boss.facing = player.x >= boss.x ? 1 : -1;
      if (boss.time >= FLY_SECONDS) startSwoop(world, boss, events);
      return;
    }
    case 'swoop': {
      // 가장 낮을 때 몸 가운데가 땅에서 26 위 (서 있으면 닿고, 뛰면 넘는다)
      boss.x += boss.vx * dt;
      const done = Math.sign(boss.targetX - boss.x) !== Math.sign(boss.vx) || boss.time > 3;
      if (done) boss.x = boss.targetX;
      boss.y = swoopHeight(boss);
      if (done) setState(boss, 'fly');
      return;
    }
    case 'fall':
      boss.vy += 1500 * dt;
      boss.y += boss.vy * dt;
      if (boss.y >= boss.groundY - BAT_BOSS_HEIGHT / 2) {
        boss.y = boss.groundY - BAT_BOSS_HEIGHT / 2;
        boss.vy = 0;
        setState(boss, 'stunned');
        world.shake = 0.2;
      }
      return;
    case 'stunned':
      if (boss.time >= STUN_SECONDS) setState(boss, 'fly');
      return;
    case 'hurt':
      // 밟힌 뒤 위로 날아오른다 (이 동안은 안 맞음)
      boss.y = Math.max(FLY_Y, boss.y - RISE_SPEED * dt);
      if (boss.time >= HURT_SECONDS) setState(boss, 'fly');
      return;
    case 'defeated':
      boss.vy += 1400 * dt;
      boss.x += boss.vx * dt;
      boss.y += boss.vy * dt;
      return;
    default:
      return;
  }
}

// 던진 코코넛에 맞으면 떨어진다
function checkCoconutHits(world: JungleWorld, boss: JungleBoss, events: JungleEvent[]): void {
  'worklet';
  if (boss.state !== 'fly' && boss.state !== 'swoop') return;
  const box = batBossBox(boss);
  if (!box) return;
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state !== 'thrown') continue;
    const r = COCONUT_RADIUS;
    if (coconut.x + r < box.x || coconut.x - r > box.x + box.width || coconut.y + r < box.y || coconut.y - r > box.y + box.height) continue;
    breakCoconut(world, coconut, events);
    setState(boss, 'fall');
    boss.vy = 0;
    events.push({ type: 'bossLaugh' });
    return;
  }
}

// 싸움터 안 코코넛이 하나도 없으면 잠시 뒤 제자리에 다시 놓는다
export function supplyCoconuts(world: JungleWorld, boss: JungleBoss, dt: number): void {
  'worklet';
  let alive = false;
  let first = -1;
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.kind !== 'coconut' || coconut.homeX < boss.minX || coconut.homeX > boss.maxX) continue;
    if (coconut.state !== 'broken') alive = true;
    else if (first < 0) first = i;
  }
  if (alive || first < 0) {
    boss.supply = SUPPLY_SECONDS;
    return;
  }
  boss.supply -= dt;
  if (boss.supply > 0) return;
  const coconut = world.coconuts[first];
  coconut.state = 'idle';
  coconut.x = coconut.homeX;
  coconut.y = coconut.homeY;
  coconut.vx = 0;
  coconut.vy = 0;
  coconut.kills = 0;
  spawnBurst(world.particles, { x: coconut.x, y: coconut.y, count: 8, colors: ['#ffe066', '#ffffff'], speed: 120, upward: true, size: 3, life: 0.4, gravity: false });
  boss.supply = SUPPLY_SECONDS;
}

function stompBoss(world: JungleWorld, boss: JungleBoss, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  player.vy = -(jumpHeld ? STOMP_BOUNCE_HELD : STOMP_BOUNCE);
  player.rising = jumpHeld;
  player.onGround = false;
  boss.hp -= 1;
  world.shake = 0.25;
  spawnBurst(world.particles, { x: boss.x, y: boss.y - 10, count: 12, colors: ['#ffd23f', '#ffffff', '#b48cff'], speed: 200, upward: false, size: 3.5, life: 0.4, gravity: false });
  if (boss.hp <= 0) {
    setState(boss, 'defeated');
    boss.vx = player.facing * 120;
    boss.vy = -480;
    world.score += BOSS_POINTS;
    openGates(world, events);
    events.push({ type: 'bossDefeat' });
    return;
  }
  setState(boss, 'hurt');
  events.push({ type: 'bossHit', hp: boss.hp });
}

export function updateBatBoss(world: JungleWorld, boss: JungleBoss, dt: number, prevBottom: number, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  moveBoss(world, boss, dt, events);
  if (boss.state !== 'wait' && boss.state !== 'defeated') supplyCoconuts(world, boss, dt);
  checkCoconutHits(world, boss, events);
  const box = batBossBox(boss);
  const player = world.player;
  if (!box || player.mode === 'cannon' || world.phase !== 'running') return;
  const body = playerBox(world);
  const overlap = body.x < box.x + box.width && body.x + body.width > box.x && body.y < box.y + box.height && body.y + body.height > box.y;
  if (!overlap) return;
  const fromAbove = player.vy > 0 && prevBottom <= box.y + STOMP_TOLERANCE + 4;
  if (boss.state === 'stunned') {
    if (fromAbove) stompBoss(world, boss, jumpHeld, events);
    return;
  }
  if (boss.state === 'hurt' || boss.state === 'fall') return;
  if (fromAbove) {
    player.vy = -STOMP_BOUNCE;
    player.onGround = false;
    world.grace = 0.2;
    events.push({ type: 'bounce' });
    return;
  }
  if (world.grace <= 0) hurtPlayer(world, events);
}
