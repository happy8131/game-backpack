import { spawnBurst } from '../action/particles';
import { hurtPlayer } from './damage';
import { STOMP_BOUNCE, STOMP_BOUNCE_HELD, STOMP_TOLERANCE } from './physics';
import { shakeStalactites } from './stalactites';
import { openGates, shutEnterGates } from './walls';
import { playerBox, type JungleBoss, type JungleEvent, type JungleWorld } from './world';

// 보스 큰 두더지 대장 (worklet, 19-3c1, 정글 월드 5스테이지)
// 땅속으로 주인공 가까이 다가옴(흙더미만 보임, 조금 떨어진 곳) → 튀어나옴 → 주인공 쪽으로 돌진 → 멈춰 깔깔 웃음 → 다시 땅속.
// 밟을수록 새 공격 (2027-01-01): 2번 밟으면 돌진 끝에 벽을 들이받아 종유석이 떨어지고, 한 번 남으면 빨개져 두 번 이어 돌진하고 짧게 웃는다.
// 쓰러지면 거꾸로 땅에 박히고 왕관이 굴러간다. 웃는 동안 밟아야만 맞는다(5번). 튀어나오거나 돌진할 때 밟으면 튕기기만 하고, 돌진할 때만 옆으로 닿으면 다친다

export const BOSS_WIDTH = 50;
export const BOSS_HEIGHT = 44;
export const BURROW_SECONDS = 1.1;
const BURROW_SPEED = 220;
// 튀어나오는 자리와 주인공 사이 거리
const EMERGE_GAP = 150;
const EMERGE_SECONDS = 0.55;
const CHARGE_SECONDS = 2.2;
const LAUGH_SECONDS = 1.5;
// 나오기 직전: 흙더미가 멈춰 크게 들썩여 자리를 알려 준다
export const RUMBLE_SECONDS = 0.35;
// 벽까지 달리는 돌진 (2번 밟은 뒤부터)
const LONG_CHARGE_SECONDS = 4;
// 두 번 돌진: 주인공을 이만큼 지나치면 미끄러지며 돌아선다
const SKID_PAST = 120;
const SKID_SECONDS = 0.35;
// 벽을 들이받은 뒤에는 오래 웃는다 (싸움터 반대쪽에서도 달려와 밟을 수 있게). 마지막에는 짧다
const SLAM_LAUGH_SECONDS = 2.3;
const ANGRY_LAUGH_SECONDS = 1.7;
// 땅에 박혔을 때 (발만 땅 위로 나오는 깊이)
const BURIED_DEPTH = 42;
const HURT_SECONDS = 0.8;
const BOSS_POINTS = 1000;

// 보스 몸 상자 (땅속에 있으면 null)
export function moleBossBox(boss: JungleBoss): { x: number; y: number; width: number; height: number } | null {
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

// 한 번만 더 밟으면 쓰러지는 상태
export function isMoleAngry(boss: JungleBoss): boolean {
  'worklet';
  return boss.kind === 'mole' && boss.hp === 1;
}

function laughSeconds(boss: JungleBoss): number {
  'worklet';
  if (isMoleAngry(boss)) return ANGRY_LAUGH_SECONDS;
  return boss.maxHp - boss.hp >= 2 ? SLAM_LAUGH_SECONDS : LAUGH_SECONDS;
}

// 체력이 줄수록 빨리 돌진한다
function chargeSpeed(boss: JungleBoss): number {
  'worklet';
  return 190 + (boss.maxHp - boss.hp) * 28;
}

// 주인공 쪽으로 달리기 시작
function startDash(world: JungleWorld, boss: JungleBoss, events: JungleEvent[]): void {
  'worklet';
  setState(boss, 'charge');
  boss.facing = world.player.x >= boss.x ? 1 : -1;
  boss.vx = boss.facing * chargeSpeed(boss);
  events.push({ type: 'bossDash' });
}

// 돌진: 처음에는 잠시 달리다 멈추고, 2번 밟은 뒤로는 벽까지 달린다
function stepDash(world: JungleWorld, boss: JungleBoss, dt: number, events: JungleEvent[]): void {
  'worklet';
  const hits = boss.maxHp - boss.hp;
  const angry = isMoleAngry(boss);
  boss.x += boss.vx * dt;
  const atWall = boss.x <= boss.minX + BOSS_WIDTH / 2 || boss.x >= boss.maxX - BOSS_WIDTH / 2;
  const past = (boss.x - world.player.x) * boss.facing;
  if (angry && boss.dashes === 1 && (atWall || past > SKID_PAST)) {
    setState(boss, 'skid');
    return;
  }
  if (!atWall && boss.time < (hits >= 2 ? LONG_CHARGE_SECONDS : CHARGE_SECONDS)) return;
  boss.x = Math.max(boss.minX + BOSS_WIDTH / 2, Math.min(boss.maxX - BOSS_WIDTH / 2, boss.x));
  boss.vx = 0;
  setState(boss, 'laugh');
  if (atWall && hits >= 2) {
    world.shake = 0.45;
    dirt(world, boss.x + boss.facing * 22, boss.groundY - 20, 10);
    events.push({ type: 'bossSlam' });
    if (!angry) shakeStalactites(world, boss);
  }
  events.push({ type: 'bossLaugh' });
}

// 쓰러짐: 튀어 올랐다 거꾸로 땅에 박혀 발을 버둥거리고, 왕관은 튀며 굴러간다
function stepDefeated(world: JungleWorld, boss: JungleBoss, dt: number): void {
  'worklet';
  boss.crownVy += 900 * dt;
  boss.crownX = Math.max(boss.minX + 10, Math.min(boss.maxX - 10, boss.crownX + boss.crownVx * dt));
  boss.crownY += boss.crownVy * dt;
  if (boss.crownY > boss.groundY - 7) {
    boss.crownY = boss.groundY - 7;
    boss.crownVy = -Math.abs(boss.crownVy) * 0.45;
    boss.crownVx *= boss.crownVy > -20 ? Math.max(0, 1 - 2.5 * dt) : 0.93;
  }
  const buried = boss.groundY + BURIED_DEPTH;
  if (boss.y >= buried && boss.vy >= 0) {
    boss.x += Math.sin(world.time * 28) * 20 * dt;
    return;
  }
  boss.vy += 1400 * dt;
  boss.x = Math.max(boss.minX + BOSS_WIDTH / 2, Math.min(boss.maxX - BOSS_WIDTH / 2, boss.x + boss.vx * dt));
  boss.y += boss.vy * dt;
  if (boss.y >= buried && boss.vy > 0) {
    boss.y = buried;
    world.shake = Math.max(world.shake, 0.3);
    dirt(world, boss.x, boss.groundY, 14);
  }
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
        shutEnterGates(world);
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
      const rumbling = boss.time > BURROW_SECONDS - RUMBLE_SECONDS;
      const step = rumbling ? 0 : Math.min(Math.abs(dx), BURROW_SPEED * dt);
      boss.x = Math.max(boss.minX + 30, Math.min(boss.maxX - 30, boss.x + Math.sign(dx) * step));
      if (Math.random() < (rumbling ? 0.7 : 0.3)) dirt(world, boss.x, boss.groundY, 1);
      if (boss.time >= BURROW_SECONDS) {
        setState(boss, 'emerge');
        boss.facing = player.x >= boss.x ? 1 : -1;
        dirt(world, boss.x, boss.groundY, 12);
      }
      return;
    }
    case 'emerge':
      if (boss.time >= EMERGE_SECONDS) {
        startDash(world, boss, events);
        boss.dashes = 1;
      }
      return;
    case 'charge':
      stepDash(world, boss, dt, events);
      return;
    case 'skid':
      // 미끄러지며 멈췄다가 주인공 쪽으로 다시 돌진
      boss.vx *= Math.max(0, 1 - 9 * dt);
      boss.x = Math.max(boss.minX + BOSS_WIDTH / 2, Math.min(boss.maxX - BOSS_WIDTH / 2, boss.x + boss.vx * dt));
      if (Math.random() < 0.5) dirt(world, boss.x + boss.facing * 18, boss.groundY, 1);
      if (boss.time >= SKID_SECONDS) {
        startDash(world, boss, events);
        boss.dashes = 2;
      }
      return;
    case 'laugh':
      if (boss.time >= laughSeconds(boss)) {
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
      stepDefeated(world, boss, dt);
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
    boss.vx = player.facing * 60;
    boss.vy = -520;
    boss.crownX = boss.x;
    boss.crownY = boss.y - 55;
    boss.crownVx = -player.facing * 55;
    boss.crownVy = -260;
    world.score += BOSS_POINTS;
    openGates(world, events);
    events.push({ type: 'bossDefeat' });
    return;
  }
  setState(boss, 'hurt');
  events.push({ type: 'bossHit', hp: boss.hp });
}

// 보스 한 프레임: 움직이고, 주인공과 닿았는지 본다
export function updateMoleBoss(world: JungleWorld, boss: JungleBoss, dt: number, prevBottom: number, jumpHeld: boolean, events: JungleEvent[]): void {
  'worklet';
  moveBoss(world, boss, dt, events);
  const box = moleBossBox(boss);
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
