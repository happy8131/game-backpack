import { spawnBurst } from '../action/particles';
import { hurtPlayer } from './damage';
import { STOMP_BOUNCE, STOMP_BOUNCE_HELD, STOMP_TOLERANCE } from './physics';
import { openGates } from './walls';
import { createBoss, playerBox, type JungleBoss, type JungleEvent, type JungleWorld } from './world';

// 보스 큰 두더지 대장 (worklet, 19-3c1, 정글 월드 5스테이지)
// 땅속으로 주인공 가까이 다가옴(흙더미만 보임, 조금 떨어진 곳) → 튀어나옴 → 주인공 쪽으로 돌진 → 멈춰 깔깔 웃음 → 다시 땅속.
// 웃는 동안 밟아야만 맞는다(5번). 튀어나오거나 돌진할 때 밟으면 튕기기만 하고, 돌진할 때만 옆으로 닿으면 다친다

export const BOSS_WIDTH = 50;
export const BOSS_HEIGHT = 44;
const BURROW_SECONDS = 1.1;
const BURROW_SPEED = 220;
// 튀어나오는 자리와 주인공 사이 거리
const EMERGE_GAP = 150;
const EMERGE_SECONDS = 0.55;
const CHARGE_SECONDS = 2.2;
const LAUGH_SECONDS = 1.5;
const HURT_SECONDS = 0.8;
const BOSS_POINTS = 1000;

// 보스 몸 상자 (땅속에 있으면 null)
export function bossBox(boss: JungleBoss): { x: number; y: number; width: number; height: number } | null {
  'worklet';
  if (boss.state === 'wait' || boss.state === 'burrow' || boss.state === 'defeated') return null;
  return { x: boss.x - BOSS_WIDTH / 2, y: boss.y - BOSS_HEIGHT, width: BOSS_WIDTH, height: BOSS_HEIGHT };
}

function dirt(world: JungleWorld, x: number, y: number, count: number): void {
  'worklet';
  spawnBurst(world.particles, { x, y, count, colors: ['#8a5a32', '#6b4220', '#b07a48'], speed: 180, upward: true, size: 4, life: 0.5, gravity: true });
}

function setState(boss: JungleBoss, state: JungleBoss['state']): void {
  'worklet';
  boss.state = state;
  boss.time = 0;
}

// 체력이 줄수록 빨리 돌진한다
function chargeSpeed(boss: JungleBoss): number {
  'worklet';
  return 190 + (5 - boss.hp) * 28;
}

function moveBoss(world: JungleWorld, boss: JungleBoss, dt: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  boss.time += dt;
  switch (boss.state) {
    case 'wait':
      // 주인공이 싸움터에 들어오면 시작
      if (player.x > boss.minX + 20) {
        setState(boss, 'burrow');
        events.push({ type: 'bossAppear' });
      }
      return;
    case 'burrow': {
      // 주인공에게서 EMERGE_GAP 떨어진 자리(넓은 쪽)로 다가가 나온다: 흙더미를 보고 돌진을 피할 틈을 준다
      const left = player.x - EMERGE_GAP;
      const right = player.x + EMERGE_GAP;
      const leftOk = left >= boss.minX + BOSS_WIDTH;
      const rightOk = right <= boss.maxX - BOSS_WIDTH;
      const target = leftOk && rightOk ? (Math.abs(left - boss.x) < Math.abs(right - boss.x) ? left : right) : rightOk ? right : left;
      const dx = target - boss.x;
      const step = Math.min(Math.abs(dx), BURROW_SPEED * dt);
      boss.x = Math.max(boss.minX + 30, Math.min(boss.maxX - 30, boss.x + Math.sign(dx) * step));
      if (Math.random() < 0.3) dirt(world, boss.x, boss.groundY, 1);
      if (boss.time >= BURROW_SECONDS) {
        setState(boss, 'emerge');
        boss.facing = player.x >= boss.x ? 1 : -1;
        dirt(world, boss.x, boss.groundY, 12);
      }
      return;
    }
    case 'emerge':
      if (boss.time >= EMERGE_SECONDS) {
        setState(boss, 'charge');
        boss.facing = player.x >= boss.x ? 1 : -1;
        boss.vx = boss.facing * chargeSpeed(boss);
      }
      return;
    case 'charge':
      boss.x += boss.vx * dt;
      if (boss.x <= boss.minX + BOSS_WIDTH / 2 || boss.x >= boss.maxX - BOSS_WIDTH / 2 || boss.time >= CHARGE_SECONDS) {
        boss.x = Math.max(boss.minX + BOSS_WIDTH / 2, Math.min(boss.maxX - BOSS_WIDTH / 2, boss.x));
        boss.vx = 0;
        setState(boss, 'laugh');
        events.push({ type: 'bossLaugh' });
      }
      return;
    case 'laugh':
      if (boss.time >= LAUGH_SECONDS) {
        setState(boss, 'burrow');
        dirt(world, boss.x, boss.groundY, 10);
      }
      return;
    case 'hurt':
      if (boss.time >= HURT_SECONDS) {
        setState(boss, 'burrow');
        dirt(world, boss.x, boss.groundY, 10);
      }
      return;
    case 'defeated':
      // 뒤집혀 튕겨 날아간다
      boss.vy += 1400 * dt;
      boss.x += boss.vx * dt;
      boss.y += boss.vy * dt;
      return;
  }
}

function hitBoss(world: JungleWorld, boss: JungleBoss, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  player.vy = -(jumpHeld ? STOMP_BOUNCE_HELD : STOMP_BOUNCE);
  player.rising = jumpHeld;
  player.onGround = false;
  boss.hp -= 1;
  world.shake = 0.25;
  spawnBurst(world.particles, { x: boss.x, y: boss.y - BOSS_HEIGHT, count: 12, colors: ['#ffd23f', '#ffffff', '#ff9f1c'], speed: 200, upward: false, size: 3.5, life: 0.4, gravity: false });
  if (boss.hp <= 0) {
    setState(boss, 'defeated');
    boss.vx = player.facing * 120;
    boss.vy = -520;
    world.score += BOSS_POINTS;
    openGates(world, events);
    events.push({ type: 'bossDefeat' });
    return;
  }
  setState(boss, 'hurt');
  events.push({ type: 'bossHit', hp: boss.hp });
}

// 보스 한 프레임: 움직이고, 주인공과 닿았는지 본다
export function updateBoss(world: JungleWorld, dt: number, prevBottom: number, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  moveBoss(world, boss, dt, events);
  const box = bossBox(boss);
  const player = world.player;
  if (!box || player.mode === 'cannon' || world.phase !== 'running') return;
  const body = playerBox(world);
  const overlap = body.x < box.x + box.width && body.x + body.width > box.x && body.y < box.y + box.height && body.y + body.height > box.y;
  if (!overlap) return;
  const fromAbove = player.vy > 0 && prevBottom <= box.y + STOMP_TOLERANCE + 4;
  if (fromAbove) {
    if (boss.state === 'laugh') {
      hitBoss(world, boss, jumpHeld, events);
      return;
    }
    // 웃지 않을 때는 튕기기만 한다 (다치지 않음)
    player.vy = -STOMP_BOUNCE;
    player.onGround = false;
    world.grace = 0.2;
    events.push({ type: 'bounce' });
    return;
  }
  // 방금 튕긴 직후(grace)에는 아직 겹쳐 있어도 다치지 않는다
  if (boss.state === 'charge' && world.grace <= 0) hurtPlayer(world, events);
}

// 다시 시작할 때 보스를 처음대로 (체력도 다시 가득)
export function resetBoss(world: JungleWorld): void {
  'worklet';
  const boss = world.boss;
  if (!boss || boss.state === 'defeated') return;
  world.boss = createBoss(boss.minX, boss.maxX, boss.groundY);
}
