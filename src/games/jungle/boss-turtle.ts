import { spawnBurst } from '../action/particles';
import { hurtPlayer } from './damage';
import { STOMP_BOUNCE, STOMP_BOUNCE_HELD, STOMP_TOLERANCE } from './physics';
import { openGates } from './walls';
import { playerBox, type JungleBoss, type JungleEvent, type JungleWorld } from './world';

// 보스 큰 악어거북 (worklet, 19-3c3, 폭포 월드 15스테이지)
// 주인공 쪽으로 천천히 걷다가 → 목을 뒤로 당겼다가 앞으로 콱 문다 → 머리가 땅에 박혀 꼼짝 못 할 때만 머리를 밟힌다 (3번).
// 등딱지는 밟아도 튕기기만(넘어갈 수 있다), 옆으로 닿거나 무는 머리에 닿으면 다친다.
// 체력이 2 아래면 머리가 박힐 때 양쪽으로 물결이 밀려와 뛰어넘어야 한다

export const TURTLE_SHELL_WIDTH = 76;
export const TURTLE_SHELL_HEIGHT = 40;
const HEAD_WIDTH = 28;
const HEAD_HEIGHT = 18;
export const TURTLE_HEAD_BASE = 38;
const BITE_REACH = 48;
export const TURTLE_WINDUP_SECONDS = 0.4;
const LUNGE_SECONDS = 0.18;
// 머리 앞 이 거리 안이면 문다 (내민 목이 서 있는 주인공에 닿는 거리)
const BITE_RANGE = 60;
const HURT_SECONDS = 0.9;
const WAVE_SPEED = 210;
const WAVE_LIFE = 2.2;
const BOSS_POINTS = 1000;

// 머리가 박혀 있는 시간 (체력이 줄수록 짧게)
function stuckSeconds(boss: JungleBoss): number {
  'worklet';
  return 1.7 - (boss.maxHp - boss.hp) * 0.25;
}

function walkSpeed(boss: JungleBoss): number {
  'worklet';
  return 55 + (boss.maxHp - boss.hp) * 18;
}

// 목을 내민 길이 (뒤로 당기면 음수)
function headReach(boss: JungleBoss): number {
  'worklet';
  if (boss.state === 'bite') {
    if (boss.time < TURTLE_WINDUP_SECONDS) return -8 * (boss.time / TURTLE_WINDUP_SECONDS);
    return Math.min(1, (boss.time - TURTLE_WINDUP_SECONDS) / LUNGE_SECONDS) * BITE_REACH;
  }
  if (boss.state === 'stuck') return BITE_REACH;
  if (boss.state === 'hurt') return BITE_REACH * Math.max(0, 1 - boss.time / HURT_SECONDS);
  return 0;
}

export function turtleHeadBox(boss: JungleBoss): { x: number; y: number; width: number; height: number } {
  'worklet';
  const cx = boss.x + boss.facing * (TURTLE_HEAD_BASE + headReach(boss));
  // 박히면 땅에 닿게 낮아진다
  const bottom = boss.state === 'stuck' || boss.state === 'hurt' ? boss.groundY : boss.groundY - 6;
  return { x: cx - HEAD_WIDTH / 2, y: bottom - HEAD_HEIGHT, width: HEAD_WIDTH, height: HEAD_HEIGHT };
}

export function turtleShellBox(boss: JungleBoss): { x: number; y: number; width: number; height: number } {
  'worklet';
  return { x: boss.x - TURTLE_SHELL_WIDTH / 2, y: boss.groundY - TURTLE_SHELL_HEIGHT, width: TURTLE_SHELL_WIDTH, height: TURTLE_SHELL_HEIGHT };
}

// 맞는지 보는 몸 전체 (등딱지 + 머리), 쓰러졌으면 null
export function turtleBossBox(boss: JungleBoss): { x: number; y: number; width: number; height: number } | null {
  'worklet';
  if (boss.state === 'defeated') return null;
  const shell = turtleShellBox(boss);
  const head = turtleHeadBox(boss);
  const left = Math.min(shell.x, head.x);
  const right = Math.max(shell.x + shell.width, head.x + head.width);
  return { x: left, y: shell.y, width: right - left, height: shell.height };
}

function setState(boss: JungleBoss, state: JungleBoss['state']): void {
  'worklet';
  boss.state = state;
  boss.time = 0;
}

function sendWaves(world: JungleWorld, boss: JungleBoss, events: JungleEvent[]): void {
  'worklet';
  const head = turtleHeadBox(boss);
  const x = head.x + head.width / 2;
  world.waves.push({ x, vx: -WAVE_SPEED, y: boss.groundY, life: WAVE_LIFE });
  world.waves.push({ x, vx: WAVE_SPEED, y: boss.groundY, life: WAVE_LIFE });
  world.shake = 0.3;
  events.push({ type: 'bossWave' });
}

function moveBoss(world: JungleWorld, boss: JungleBoss, dt: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  boss.time += dt;
  switch (boss.state) {
    case 'wait':
      if (player.x > boss.minX + 20) {
        setState(boss, 'walk');
        events.push({ type: 'bossAppear' });
      }
      return;
    case 'walk': {
      boss.facing = player.x >= boss.x ? 1 : -1;
      const half = TURTLE_SHELL_WIDTH / 2;
      boss.x += boss.facing * walkSpeed(boss) * dt;
      boss.x = Math.max(boss.minX + half, Math.min(boss.maxX - half - 10, boss.x));
      const headX = boss.x + boss.facing * TURTLE_HEAD_BASE;
      if (Math.abs(player.x - headX) < BITE_RANGE && boss.time > 0.5) setState(boss, 'bite');
      return;
    }
    case 'bite':
      if (boss.time >= TURTLE_WINDUP_SECONDS + LUNGE_SECONDS) {
        setState(boss, 'stuck');
        events.push({ type: 'turtleBite' });
        world.shake = 0.15;
        spawnBurst(world.particles, { x: boss.x + boss.facing * (TURTLE_HEAD_BASE + BITE_REACH), y: boss.groundY, count: 8, colors: ['#8a6a44', '#b08a5c'], speed: 140, upward: true, size: 3, life: 0.4, gravity: true });
        if (boss.hp <= 2) sendWaves(world, boss, events);
      }
      return;
    case 'stuck':
      if (boss.time >= stuckSeconds(boss)) setState(boss, 'walk');
      return;
    case 'hurt':
      if (boss.time >= HURT_SECONDS) setState(boss, 'walk');
      return;
    case 'defeated':
      boss.vy += 1400 * dt;
      boss.y += boss.vy * dt;
      return;
    default:
      return;
  }
}

// 물결: 땅을 따라 밀려가다 사라진다. 땅에 선 주인공에 닿으면 다친다
function updateWaves(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  if (world.waves.length === 0) return;
  const player = world.player;
  const kept = [];
  for (let i = 0; i < world.waves.length; i++) {
    const wave = world.waves[i];
    wave.x += wave.vx * dt;
    wave.life -= dt;
    if (wave.life <= 0) continue;
    kept.push(wave);
    if (world.phase === 'running' && Math.abs(wave.x - player.x) < 16 && player.y > wave.y - 14 && world.grace <= 0) hurtPlayer(world, events);
  }
  world.waves = kept;
}

function overlaps(a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean {
  'worklet';
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function stompHead(world: JungleWorld, boss: JungleBoss, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  player.vy = -(jumpHeld ? STOMP_BOUNCE_HELD : STOMP_BOUNCE);
  player.rising = jumpHeld;
  player.onGround = false;
  world.grace = 0.3;
  boss.hp -= 1;
  world.shake = 0.25;
  const head = turtleHeadBox(boss);
  spawnBurst(world.particles, { x: head.x + head.width / 2, y: head.y, count: 12, colors: ['#ffd23f', '#ffffff', '#8fc46a'], speed: 200, upward: true, size: 3.5, life: 0.4, gravity: false });
  if (boss.hp <= 0) {
    setState(boss, 'defeated');
    boss.vy = -300;
    world.waves = [];
    world.score += BOSS_POINTS;
    openGates(world, events);
    events.push({ type: 'bossDefeat' });
    return;
  }
  setState(boss, 'hurt');
  events.push({ type: 'bossHit', hp: boss.hp });
}

function bounceOff(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  player.vy = -STOMP_BOUNCE;
  player.onGround = false;
  world.grace = 0.2;
  events.push({ type: 'bounce' });
}

export function updateTurtleBoss(world: JungleWorld, boss: JungleBoss, dt: number, prevBottom: number, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  moveBoss(world, boss, dt, events);
  updateWaves(world, dt, events);
  const player = world.player;
  if (boss.state === 'wait' || boss.state === 'defeated' || player.mode === 'cannon' || world.phase !== 'running') return;
  const body = playerBox(world);
  const head = turtleHeadBox(boss);
  const shell = turtleShellBox(boss);
  const falling = player.vy > 0;
  if (overlaps(body, head)) {
    const fromAbove = falling && prevBottom <= head.y + STOMP_TOLERANCE + 4;
    if (boss.state === 'stuck' && fromAbove) {
      stompHead(world, boss, jumpHeld, events);
      return;
    }
    if (boss.state === 'hurt') return;
    if (fromAbove) {
      bounceOff(world, events);
      return;
    }
    if (world.grace <= 0) hurtPlayer(world, events);
    return;
  }
  if (overlaps(body, shell)) {
    if (falling && prevBottom <= shell.y + STOMP_TOLERANCE + 4) {
      bounceOff(world, events);
      return;
    }
    if (world.grace <= 0) hurtPlayer(world, events);
  }
}
