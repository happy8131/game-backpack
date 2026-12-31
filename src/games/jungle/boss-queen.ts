import { spawnBurst } from '../action/particles';
import { supplyCoconuts } from './boss-bat';
import { breakCoconut } from './coconut-break';
import { hurtPlayer } from './damage';
import { COCONUT_RADIUS } from './physics';
import { openGates } from './walls';
import { playerBox, QUEEN_FLY_Y, type JungleBoss, type JungleEvent, type JungleWorld } from './world';

// 보스 말벌 여왕 (worklet, 19-3c4, 눈 덮인 산 20스테이지 = 마지막 보스)
// 싸움터 위를 8자로 날다가 → 주인공 자리로 낮게 덮쳐 온다(체력이 줄수록 빨라짐). 밟거나 구르면 다치고 코코넛으로만 맞는다.
// 코코넛에 맞으면 움찔한 뒤 화가 나서 졸개 말벌을 부른다(체력 4·3이면 1마리, 2·1이면 2마리). 5번 맞히면 쓰러진다.
// 싸움터 코코넛이 다 깨지면 잠시 뒤 제자리에 다시 생긴다

export const QUEEN_WIDTH = 50;
export const QUEEN_HEIGHT = 34;
const FLY_SECONDS = 2.4;
const FLY_SPEED = 170;
const FIGURE_WIDTH = 170;
// 덮치는 빠르기 (체력이 줄수록 빨라진다), 주인공을 지나 더 가는 거리
const SWOOP_SPEED = 180;
const SWOOP_SPEED_STEP = 22;
const SWOOP_PAST = 130;
const HURT_SECONDS = 0.8;
const MAX_MINIONS = 3;
const BOSS_POINTS = 1000;

// 몸 상자 (가운데 기준). 기다리거나 쓰러졌으면 null
export function queenBossBox(boss: JungleBoss): { x: number; y: number; width: number; height: number } | null {
  'worklet';
  if (boss.state === 'wait' || boss.state === 'defeated') return null;
  return { x: boss.x - QUEEN_WIDTH / 2, y: boss.y - QUEEN_HEIGHT / 2, width: QUEEN_WIDTH, height: QUEEN_HEIGHT };
}

function setState(boss: JungleBoss, state: JungleBoss['state']): void {
  'worklet';
  boss.state = state;
  boss.time = 0;
}

function startSwoop(world: JungleWorld, boss: JungleBoss): void {
  'worklet';
  setState(boss, 'swoop');
  const dir = world.player.x >= boss.x ? 1 : -1;
  boss.fromX = boss.x;
  boss.fromY = boss.y;
  boss.crossX = world.player.x;
  boss.targetX = Math.max(boss.minX + 30, Math.min(boss.maxX - 30, boss.crossX + dir * SWOOP_PAST));
  boss.facing = dir;
  boss.vx = dir * (SWOOP_SPEED + (boss.maxHp - boss.hp) * SWOOP_SPEED_STEP);
}

// 덮치는 높이: 시작 → crossX에서 가장 낮게(서 있으면 닿고 뛰면 넘는 높이) → 끝에서 다시 날던 높이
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
  return low + (QUEEN_FLY_Y - low) * (1 - Math.cos((u * Math.PI) / 2));
}

// 졸개 말벌 부르기 (싸움터 위쪽 여기저기에서 좌우로 흔들림)
function callMinions(world: JungleWorld, boss: JungleBoss, events: JungleEvent[]): void {
  'worklet';
  let alive = 0;
  for (let i = 0; i < world.enemies.length; i++) {
    if (world.enemies[i].minion && world.enemies[i].alive) alive++;
  }
  const want = boss.hp >= 3 ? 1 : 2;
  for (let k = 0; k < want && alive < MAX_MINIONS; k++) {
    const side = (boss.hp + k) % 2 === 0 ? -1 : 1;
    const x = Math.max(boss.minX + 50, Math.min(boss.maxX - 50, boss.x + side * (70 + k * 40)));
    const y = 120 + k * 22;
    world.enemies.push({
      kind: 'wasp',
      x,
      y,
      baseX: x,
      baseY: y,
      vx: 0,
      vy: 0,
      minX: boss.minX,
      maxX: boss.maxX,
      axis: 'horizontal',
      alive: true,
      grounded: false,
      defeatTime: 0,
      rammed: false,
      action: 0,
      timer: k * 0.4,
      minion: true,
    });
    spawnBurst(world.particles, { x, y, count: 8, colors: ['#ffd23f', '#3a2a10'], speed: 120, upward: false, size: 3, life: 0.35, gravity: false });
    alive++;
  }
  events.push({ type: 'queenCall' });
}

function moveQueen(world: JungleWorld, boss: JungleBoss, dt: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  boss.time += dt;
  switch (boss.state) {
    case 'wait':
      // 둥지 위에 있다가 주인공이 싸움터에 들어오면 날아온다
      boss.y = QUEEN_FLY_Y - 40 + Math.sin(world.time * 3) * 4;
      if (player.x > boss.minX + 20) {
        setState(boss, 'fly');
        events.push({ type: 'bossAppear' });
      }
      return;
    case 'fly': {
      // 싸움터 가운데를 중심으로 8자로 난다
      const cx = (boss.minX + boss.maxX) / 2;
      const phase = world.time * (1.1 + (boss.maxHp - boss.hp) * 0.12);
      const goalX = cx + Math.sin(phase) * FIGURE_WIDTH;
      const goalY = QUEEN_FLY_Y + Math.sin(phase * 2) * 16;
      const dx = goalX - boss.x;
      const dy = goalY - boss.y;
      boss.x += Math.sign(dx) * Math.min(Math.abs(dx), FLY_SPEED * dt);
      boss.y += Math.sign(dy) * Math.min(Math.abs(dy), FLY_SPEED * dt);
      boss.facing = player.x >= boss.x ? 1 : -1;
      if (boss.time >= FLY_SECONDS) startSwoop(world, boss);
      return;
    }
    case 'swoop': {
      boss.x += boss.vx * dt;
      const done = Math.sign(boss.targetX - boss.x) !== Math.sign(boss.vx) || boss.time > 3;
      if (done) boss.x = boss.targetX;
      boss.y = swoopHeight(boss);
      if (done) setState(boss, 'fly');
      return;
    }
    case 'hurt':
      // 움찔하며 위로 솟은 뒤 화가 나서 졸개를 부른다
      boss.y = Math.max(QUEEN_FLY_Y, boss.y - 120 * dt);
      if (boss.time >= HURT_SECONDS) {
        callMinions(world, boss, events);
        setState(boss, 'fly');
      }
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

function defeatQueen(world: JungleWorld, boss: JungleBoss, events: JungleEvent[]): void {
  'worklet';
  setState(boss, 'defeated');
  boss.vx = world.player.facing * 120;
  boss.vy = -420;
  world.score += BOSS_POINTS;
  // 졸개도 다 쓰러진다
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.minion || !enemy.alive) continue;
    enemy.alive = false;
    enemy.defeatTime = 0;
  }
  openGates(world, events);
  events.push({ type: 'bossDefeat' });
}

// 던진 코코넛에 맞으면 체력 -1
function checkCoconutHits(world: JungleWorld, boss: JungleBoss, events: JungleEvent[]): void {
  'worklet';
  if (boss.state !== 'fly' && boss.state !== 'swoop') return;
  const box = queenBossBox(boss);
  if (!box) return;
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state !== 'thrown') continue;
    const r = COCONUT_RADIUS;
    if (coconut.x + r < box.x || coconut.x - r > box.x + box.width || coconut.y + r < box.y || coconut.y - r > box.y + box.height) continue;
    breakCoconut(world, coconut, events);
    boss.hp -= 1;
    world.shake = 0.25;
    spawnBurst(world.particles, { x: boss.x, y: boss.y, count: 14, colors: ['#ffd23f', '#ffffff', '#ff8a3d'], speed: 210, upward: false, size: 3.5, life: 0.45, gravity: false });
    if (boss.hp <= 0) {
      defeatQueen(world, boss, events);
      return;
    }
    setState(boss, 'hurt');
    events.push({ type: 'bossHit', hp: boss.hp });
    return;
  }
}

export function updateQueenBoss(world: JungleWorld, boss: JungleBoss, dt: number, events: JungleEvent[]): void {
  'worklet';
  moveQueen(world, boss, dt, events);
  if (boss.state !== 'wait' && boss.state !== 'defeated') supplyCoconuts(world, boss, dt);
  checkCoconutHits(world, boss, events);
  const box = queenBossBox(boss);
  const player = world.player;
  if (!box || boss.state === 'hurt' || player.mode === 'cannon' || world.phase !== 'running') return;
  const body = playerBox(world);
  const overlap = body.x < box.x + box.width && body.x + body.width > box.x && body.y < box.y + box.height && body.y + body.height > box.y;
  // 침이 있어 밟아도 구르며 부딪혀도 다친다
  if (overlap && world.grace <= 0) hurtPlayer(world, events);
}

// 다시 시작할 때 졸개를 없앤다 (보스는 boss.ts resetBoss가 처음대로)
export function removeMinions(world: JungleWorld): void {
  'worklet';
  world.enemies = world.enemies.filter((enemy) => !enemy.minion);
}
