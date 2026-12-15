import { boxesOverlap, circleBoxOverlap, circlesOverlap, shrinkBox, type Box } from '../action/collision';
import { spawnBurst, spawnConfetti } from '../action/particles';
import { spawnRing } from '../action/rings';
import { enemyBulletCircle } from './bullets';
import { bossBonus, HIT_PENALTY, HIT_POINTS, killBonus } from './scoring';
import {
  BOSS_SIZES,
  ENEMY_KINDS,
  FLASH_SECONDS,
  INVINCIBLE_SECONDS,
  PLAYER_BULLET_SIZE,
  PLAYER_HIT_RADIUS,
  SHAKE_SECONDS,
  SKY_WORLD_SIZE,
} from './physics';
import type { Bullet, Enemy, SkyShooterEvent, SkyShooterWorld } from './world';

// 충돌 처리와 점수: 내 총알 → 적·보스, 적 총알·적 몸체·보스 몸체 → 내 비행기 (worklet). 점수 규칙은 scoring.ts

const FIRE_COLORS = ['#ffd23f', '#f76b15', '#ffffff'] as const;
const SPARK_COLORS = ['#ffffff', '#ffe066'] as const;
const HIT_COLORS = ['#ffffff', '#9ec5ff', '#3c87f7'] as const;
const CONFETTI_COLORS = ['#e5484d', '#ffd23f', '#3c87f7', '#30a46c', '#f76b15', '#8e4ec6'] as const;
const RING_COLOR = '#ffe8a3';
// 판정을 그림보다 이만큼 작게 한다
const HIT_INSET = 3;

function enemyBox(enemy: Enemy): Box {
  'worklet';
  const { width, height } = ENEMY_KINDS[enemy.kind];
  return shrinkBox({ x: enemy.x - width / 2, y: enemy.y - height / 2, width, height }, HIT_INSET);
}

export function bossBox(world: SkyShooterWorld): Box | null {
  'worklet';
  const boss = world.boss;
  if (!boss) return null;
  const { width, height } = BOSS_SIZES[boss.kind];
  return shrinkBox({ x: boss.x - width / 2, y: boss.y - height / 2, width, height }, HIT_INSET * 3);
}

function bulletBox(bullet: Bullet): Box {
  'worklet';
  const { width, height } = PLAYER_BULLET_SIZE;
  return { x: bullet.x - width / 2, y: bullet.y - height / 2, width, height };
}

// 폭발: 불꽃 조각 + 기체 색 파편(크고 오래 남음) + 충격파 고리
function explode(world: SkyShooterWorld, x: number, y: number, color: string, scale: number): void {
  'worklet';
  spawnBurst(world.particles, {
    x, y, count: Math.round(12 * scale), colors: FIRE_COLORS, speed: 200 * Math.sqrt(scale),
    upward: false, size: 5, life: 0.45, gravity: false,
  });
  spawnBurst(world.particles, {
    x, y, count: Math.round(6 * scale), colors: [color], speed: 150 * Math.sqrt(scale),
    upward: false, size: 7, life: 0.7, gravity: true,
  });
  spawnRing(world.rings, x, y, 34 * Math.sqrt(scale), RING_COLOR, 0.35, 3);
}

// 총알이 맞은 자리에 작은 불똥
function spark(world: SkyShooterWorld, x: number, y: number): void {
  'worklet';
  spawnBurst(world.particles, {
    x, y, count: 3, colors: SPARK_COLORS, speed: 120, upward: true, size: 3, life: 0.2, gravity: false,
  });
}

// 적 격추: 크기에 맞는 폭발. 중간 보스는 큰 폭발과 흔들림
function destroyEnemy(world: SkyShooterWorld, enemy: Enemy, events: SkyShooterEvent[]): void {
  'worklet';
  world.score += killBonus(enemy.kind);
  const color = ENEMY_KINDS[enemy.kind].color;
  if (enemy.kind === 'elite') {
    explode(world, enemy.x, enemy.y, color, 2.5);
    spawnRing(world.rings, enemy.x, enemy.y, 90, '#ffffff', 0.5, 4);
    world.shake = Math.max(world.shake, SHAKE_SECONDS * 0.7);
    events.push({ type: 'eliteDown' });
    return;
  }
  explode(world, enemy.x, enemy.y, color, enemy.kind === 'gunner' ? 1.6 : 1);
  events.push({ type: 'kill' });
}

// 보스 격파: 연달아 터지는 큰 폭발과 색종이, 남은 적과 총알은 사라진다
function defeatBoss(world: SkyShooterWorld, events: SkyShooterEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  const { width } = BOSS_SIZES[boss.kind];
  world.score += bossBonus(boss.kind);
  explode(world, boss.x, boss.y, '#ffffff', 4);
  explode(world, boss.x - width / 3, boss.y + 10, '#ffd23f', 1.5);
  explode(world, boss.x + width / 3, boss.y + 10, '#ffd23f', 1.5);
  spawnRing(world.rings, boss.x, boss.y, 220, '#ffffff', 0.8, 6);
  for (const enemy of world.enemies) explode(world, enemy.x, enemy.y, ENEMY_KINDS[enemy.kind].color, 0.7);
  world.boss = null;
  world.enemies = [];
  world.enemyBullets = [];
  world.shake = SHAKE_SECONDS * 2;
  world.phase = 'cleared';
  spawnConfetti(world.particles, SKY_WORLD_SIZE.width, CONFETTI_COLORS);
  events.push({ type: 'clear', hits: world.hits, score: world.score });
}

// 내 총알이 적이나 보스에 맞았는지
export function checkPlayerBullets(world: SkyShooterWorld, events: SkyShooterEvent[]): void {
  'worklet';
  const remaining: Bullet[] = [];
  const boss = world.boss;
  const bossHitBox = boss && !boss.entering ? bossBox(world) : null;

  for (const bullet of world.playerBullets) {
    const box = bulletBox(bullet);
    let used = false;

    for (const enemy of world.enemies) {
      if (enemy.hp <= 0 || !boxesOverlap(box, enemyBox(enemy))) continue;
      enemy.hp -= 1;
      enemy.flash = FLASH_SECONDS;
      world.score += HIT_POINTS;
      used = true;
      if (enemy.hp <= 0) {
        destroyEnemy(world, enemy, events);
      } else {
        spark(world, bullet.x, bullet.y);
      }
      break;
    }

    if (!used && boss && bossHitBox && world.phase === 'running' && boxesOverlap(box, bossHitBox)) {
      boss.hp -= 1;
      boss.flash = FLASH_SECONDS;
      world.score += HIT_POINTS;
      used = true;
      spark(world, bullet.x, bullet.y);
      if (boss.hp <= 0) defeatBoss(world, events);
    }

    if (!used) remaining.push(bullet);
  }
  // 이번에 격추된 적은 뺀다 (보스를 깨면 이미 비워졌다)
  world.enemies = world.enemies.filter((enemy) => enemy.hp > 0);
  world.playerBullets = world.phase === 'cleared' ? [] : remaining;
}

// 내 비행기가 맞았다: 하트와 점수를 줄이고, 화면의 적 총알을 지워 숨 돌릴 틈을 준다
function hurtPlayer(world: SkyShooterWorld, events: SkyShooterEvent[]): void {
  'worklet';
  const { x, y } = world.player;
  world.hits += 1;
  world.hearts -= 1;
  world.score = Math.max(0, world.score - HIT_PENALTY);
  world.invincible = INVINCIBLE_SECONDS;
  world.shake = SHAKE_SECONDS;
  world.enemyBullets = [];
  spawnBurst(world.particles, {
    x, y, count: 14, colors: HIT_COLORS, speed: 240, upward: false, size: 5, life: 0.45, gravity: false,
  });
  spawnRing(world.rings, x, y, 60, '#9ec5ff', 0.4, 4);
  if (world.hearts <= 0) {
    world.phase = 'failed';
    world.playerBullets = [];
    explode(world, x, y, '#3c87f7', 3);
    events.push({ type: 'fail' });
  } else {
    events.push({ type: 'hit', hearts: world.hearts });
  }
}

// 적 총알, 적 몸체, 보스 몸체에 부딪혔는지
export function checkPlayerHit(world: SkyShooterWorld, events: SkyShooterEvent[]): void {
  'worklet';
  if (world.invincible > 0 || world.phase !== 'running') return;
  const playerCircle = { x: world.player.x, y: world.player.y, radius: PLAYER_HIT_RADIUS };

  for (const bullet of world.enemyBullets) {
    if (circlesOverlap(playerCircle, enemyBulletCircle(bullet))) {
      hurtPlayer(world, events);
      return;
    }
  }

  for (const enemy of world.enemies) {
    if (!circleBoxOverlap(playerCircle, enemyBox(enemy))) continue;
    // 부딪힌 적은 함께 부서진다
    enemy.hp = 0;
    explode(world, enemy.x, enemy.y, ENEMY_KINDS[enemy.kind].color, 1);
    world.enemies = world.enemies.filter((other) => other.hp > 0);
    hurtPlayer(world, events);
    return;
  }

  const bossHitBox = bossBox(world);
  if (bossHitBox && circleBoxOverlap(playerCircle, bossHitBox)) hurtPlayer(world, events);
}
