import { angleTo, fireAngle, fireAt } from './bullets';
import { BOSS_SIZES } from './physics';
import type { Boss, SkyShooterWorld } from './world';

// 보스 공격 모양 (worklet). 단계(stage)가 오르면 공격 방식 자체가 바뀐다.
// - 대포형: 1단계 부채꼴 5발 → 2단계 넓은 부채꼴 7발과 조준 연사를 번갈아
// - 회전형: 1단계 도는 원형 12발 → 2단계 원형 14발 + 쉬지 않는 2갈래 나선
// - 쌍포형: 1단계 양쪽 조준(3번에 1번 3갈래) → 2단계 양쪽 조준 + 빈틈 하나 있는 탄막 벽
// - 요새(최종): 1단계 부채꼴과 양쪽 조준 → 2단계 원형과 연사 → 3단계 3갈래 나선 + 부채꼴과 탄막 벽

// 연사 한 발 사이 간격과 나선 한 번 사이 간격(초)
const BURST_INTERVAL = 0.11;
const STREAM_INTERVAL = 0.13;
// 포신 간격 (쌍포형, 요새)
const TWIN_GUN_OFFSET = 42;
const FORTRESS_GUN_OFFSET = 62;

function muzzleY(boss: Boss): number {
  'worklet';
  return boss.y + BOSS_SIZES[boss.kind].height / 2;
}

// 내 비행기 쪽을 가운데로 count발을 spread(라디안) 폭으로 벌려 쏜다
function spread(world: SkyShooterWorld, x: number, y: number, count: number, width: number, speed: number): void {
  'worklet';
  const center = angleTo(x, y, world.player.x, world.player.y);
  for (let i = 0; i < count; i++) {
    fireAngle(world.enemyBullets, x, y, center + (i / (count - 1) - 0.5) * width, speed);
  }
}

// 사방으로 count발. turn만큼 돌려서 빈틈 위치가 매번 바뀐다
function ring(world: SkyShooterWorld, boss: Boss, count: number, turn: number, speed: number): void {
  'worklet';
  for (let i = 0; i < count; i++) {
    fireAngle(world.enemyBullets, boss.x, boss.y, turn + (i / count) * Math.PI * 2, speed);
  }
}

// 아래로 부채꼴 벽. 붙어 있는 두 발을 빼서 지나갈 틈을 하나 남긴다
function wall(world: SkyShooterWorld, boss: Boss, count: number, speed: number): void {
  'worklet';
  const gap = 1 + Math.floor(Math.random() * (count - 3));
  for (let i = 0; i < count; i++) {
    if (i === gap || i === gap + 1) continue;
    fireAngle(world.enemyBullets, boss.x, muzzleY(boss), (i / (count - 1) - 0.5) * 1.8, speed);
  }
}

function twinGuns(world: SkyShooterWorld, boss: Boss, offset: number, speed: number): void {
  'worklet';
  const { x: px, y: py } = world.player;
  fireAt(world.enemyBullets, boss.x - offset, muzzleY(boss), px, py, speed);
  fireAt(world.enemyBullets, boss.x + offset, muzzleY(boss), px, py, speed);
}

function startBurst(boss: Boss, shots: number): void {
  'worklet';
  boss.burstLeft = shots;
  boss.burstTimer = 0;
}

// 정해진 간격마다 하는 공격 한 번
export function bossAttack(world: SkyShooterWorld, boss: Boss): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;
  const y = muzzleY(boss);
  const even = boss.shotCount % 2 === 0;
  switch (boss.kind) {
    case 'cannon':
      if (boss.stage === 1) spread(world, boss.x, y, 5, 0.9, speed);
      else if (even) spread(world, boss.x, y, 7, 1.2, speed);
      else startBurst(boss, 4);
      break;
    case 'spinner':
      ring(world, boss, boss.stage === 1 ? 12 : 14, boss.shotCount * 0.26, speed);
      break;
    case 'twin':
      twinGuns(world, boss, TWIN_GUN_OFFSET, speed);
      if (boss.stage === 1 && boss.shotCount % 3 === 2) spread(world, boss.x, y, 3, 0.7, speed * 0.85);
      if (boss.stage >= 2 && !even) wall(world, boss, 11, speed * 0.8);
      break;
    case 'fortress':
      if (boss.stage === 1) {
        if (even) spread(world, boss.x, y, 7, 1.1, speed);
        else twinGuns(world, boss, FORTRESS_GUN_OFFSET, speed * 1.1);
      } else if (boss.stage === 2) {
        ring(world, boss, 16, boss.shotCount * 0.2, speed * 0.8);
        startBurst(boss, 3);
      } else if (even) {
        spread(world, boss.x, y, 9, 1.4, speed);
      } else {
        wall(world, boss, 13, speed * 0.85);
      }
      break;
  }
  boss.shotCount += 1;
}

// 쉬지 않고 흘리는 나선 (회전형 2단계: 2갈래, 요새 3단계: 3갈래)
function streamArms(boss: Boss): number {
  'worklet';
  if (boss.kind === 'spinner' && boss.stage >= 2) return 2;
  if (boss.kind === 'fortress' && boss.stage >= 3) return 3;
  return 0;
}

// 매 프레임: 진행 중인 연사와 나선
export function updateBossStreams(world: SkyShooterWorld, boss: Boss, dt: number): void {
  'worklet';
  const speed = world.config.boss.bulletSpeed;

  if (boss.burstLeft > 0) {
    boss.burstTimer -= dt;
    if (boss.burstTimer <= 0) {
      fireAt(world.enemyBullets, boss.x, muzzleY(boss), world.player.x, world.player.y, speed * 1.15);
      boss.burstLeft -= 1;
      boss.burstTimer = BURST_INTERVAL;
    }
  }

  const arms = streamArms(boss);
  if (arms === 0) return;
  boss.streamTimer -= dt;
  if (boss.streamTimer > 0) return;
  boss.streamTimer = STREAM_INTERVAL * (arms === 3 ? 1.3 : 1);
  const base = boss.age * 2.4;
  for (let i = 0; i < arms; i++) {
    fireAngle(world.enemyBullets, boss.x, boss.y, base + (i / arms) * Math.PI * 2, speed * 0.75);
  }
}
