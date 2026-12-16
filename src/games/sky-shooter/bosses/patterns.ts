import { angleTo, fireAngle, fireAt } from '../bullets';
import { BOSS_SIZES } from '../physics';
import type { Boss, SkyShooterWorld } from '../world';

// 여러 보스가 함께 쓰는 탄 모양 (worklet): 부채꼴, 원형, 빈틈 있는 벽, 양쪽 조준, 연사, 나선

// 연사 한 발 사이 간격과 나선 한 번 사이 간격(초)
const BURST_INTERVAL = 0.11;
const STREAM_INTERVAL = 0.13;

export function muzzleY(boss: Boss): number {
  'worklet';
  return boss.y + BOSS_SIZES[boss.kind].height / 2;
}

// 내 비행기 쪽을 가운데로 count발을 width(라디안) 폭으로 벌려 쏜다
export function spread(world: SkyShooterWorld, x: number, y: number, count: number, width: number, speed: number): void {
  'worklet';
  const center = angleTo(x, y, world.player.x, world.player.y);
  for (let i = 0; i < count; i++) {
    fireAngle(world.enemyBullets, x, y, center + (i / (count - 1) - 0.5) * width, speed);
  }
}

// (x, y)에서 사방으로 count발. turn만큼 돌려서 빈틈 위치가 매번 바뀐다
export function ringAt(world: SkyShooterWorld, x: number, y: number, count: number, turn: number, speed: number): void {
  'worklet';
  for (let i = 0; i < count; i++) {
    fireAngle(world.enemyBullets, x, y, turn + (i / count) * Math.PI * 2, speed);
  }
}

export function ring(world: SkyShooterWorld, boss: Boss, count: number, turn: number, speed: number): void {
  'worklet';
  ringAt(world, boss.x, boss.y, count, turn, speed);
}

// 아래로 부채꼴 벽. 붙어 있는 두 발을 빼서 지나갈 틈을 하나 남긴다
export function wall(world: SkyShooterWorld, boss: Boss, count: number, speed: number): void {
  'worklet';
  const gap = 1 + Math.floor(Math.random() * (count - 3));
  for (let i = 0; i < count; i++) {
    if (i === gap || i === gap + 1) continue;
    fireAngle(world.enemyBullets, boss.x, muzzleY(boss), (i / (count - 1) - 0.5) * 1.8, speed);
  }
}

// 보스 양쪽 포신에서 내 비행기를 조준
export function twinGuns(world: SkyShooterWorld, boss: Boss, offset: number, speed: number): void {
  'worklet';
  const { x: px, y: py } = world.player;
  fireAt(world.enemyBullets, boss.x - offset, muzzleY(boss), px, py, speed);
  fireAt(world.enemyBullets, boss.x + offset, muzzleY(boss), px, py, speed);
}

// 같은 방향으로 여러 발 (매 프레임 updateBurst가 한 발씩 쏜다)
export function startBurst(boss: Boss, shots: number): void {
  'worklet';
  boss.burstLeft = shots;
  boss.burstTimer = 0;
}

export function updateBurst(world: SkyShooterWorld, boss: Boss, dt: number): void {
  'worklet';
  if (boss.burstLeft <= 0) return;
  boss.burstTimer -= dt;
  if (boss.burstTimer > 0) return;
  fireAt(world.enemyBullets, boss.x, muzzleY(boss), world.player.x, world.player.y, world.config.boss.bulletSpeed * 1.15);
  boss.burstLeft -= 1;
  boss.burstTimer = BURST_INTERVAL;
}

// 쉬지 않고 흘리는 arms갈래 나선 (회전형 2단계, 요새 3단계)
export function updateStream(world: SkyShooterWorld, boss: Boss, arms: number, dt: number): void {
  'worklet';
  if (arms === 0) return;
  boss.streamTimer -= dt;
  if (boss.streamTimer > 0) return;
  boss.streamTimer = STREAM_INTERVAL * (arms === 3 ? 1.3 : 1);
  const base = boss.age * 2.4;
  for (let i = 0; i < arms; i++) {
    fireAngle(world.enemyBullets, boss.x, boss.y, base + (i / arms) * Math.PI * 2, world.config.boss.bulletSpeed * 0.75);
  }
}
