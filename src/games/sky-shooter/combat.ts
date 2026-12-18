import { boxesOverlap, circleBoxOverlap, circlesOverlap, shrinkBox, type Box } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { spawnRing } from '../action/rings';
import { bossTouches, hitBossWithBullet } from './boss-combat';
import { enemyBulletCircle, fireRing } from './bullets';
import { explode, spark } from './combat-effects';
import { maybeDropItem } from './items';
import { HIT_PENALTY, HIT_POINTS, killBonus } from './scoring';
import {
  ENEMY_KINDS,
  FLASH_SECONDS,
  HEART_DROP_COOLDOWN_SECONDS,
  INVINCIBLE_SECONDS,
  MINE_BULLET_RATIO,
  MINE_KILL_BURST,
  MIN_POWER,
  PLAYER_BULLET_SIZE,
  PLAYER_HIT_RADIUS,
  SHAKE_SECONDS,
  SHIELD_HALF_WIDTH,
  SPECIAL_PER_ELITE,
  SPECIAL_PER_HIT,
  SPECIAL_PER_HURT,
  SPECIAL_PER_KILL,
} from './physics';
import { chargeSpecial } from './special-gauge';
import type { Bullet, Enemy, SkyShooterEvent, SkyShooterWorld } from './world';

// 충돌 처리와 점수: 내 총알 → 적·보스, 적 총알·적 몸체·보스 몸체 → 내 비행기 (worklet).
// 보스 쪽은 boss-combat.ts, 폭발 효과는 combat-effects.ts, 점수 규칙은 scoring.ts

const HIT_COLORS = ['#ffffff', '#9ec5ff', '#3c87f7'] as const;
const SHIELD_BREAK_COLOR = '#9ec5ff';
// 판정을 그림보다 이만큼 작게 한다
const HIT_INSET = 3;

function enemyBox(enemy: Enemy): Box {
  'worklet';
  const { width, height } = ENEMY_KINDS[enemy.kind];
  return shrinkBox({ x: enemy.x - width / 2, y: enemy.y - height / 2, width, height }, HIT_INSET);
}

function bulletBox(bullet: Bullet): Box {
  'worklet';
  const { width, height } = PLAYER_BULLET_SIZE;
  return { x: bullet.x - width / 2, y: bullet.y - height / 2, width, height };
}

// 적 격추: 크기에 맞는 폭발. 중간 보스는 큰 폭발과 흔들림. 가끔 아이템을 떨어뜨리고 필살기 게이지가 찬다
function destroyEnemy(world: SkyShooterWorld, enemy: Enemy, events: SkyShooterEvent[]): void {
  'worklet';
  world.score += killBonus(enemy.kind);
  maybeDropItem(world, enemy.kind, enemy.x, enemy.y);
  chargeSpecial(world, enemy.kind === 'elite' ? SPECIAL_PER_ELITE : SPECIAL_PER_KILL, events);
  const color = ENEMY_KINDS[enemy.kind].color;
  if (enemy.kind === 'elite') {
    explode(world, enemy.x, enemy.y, color, 2.5);
    spawnRing(world.rings, enemy.x, enemy.y, 90, '#ffffff', 0.5, 4);
    world.shake = Math.max(world.shake, SHAKE_SECONDS * 0.7);
    events.push({ type: 'eliteDown' });
    return;
  }
  explode(world, enemy.x, enemy.y, color, enemy.kind === 'gunner' || enemy.kind === 'shield' ? 1.6 : 1);
  // 기뢰는 부숴도 작게 터진다
  if (enemy.kind === 'mine') {
    fireRing(world.enemyBullets, enemy.x, enemy.y, MINE_KILL_BURST, world.config.enemyBulletSpeed * MINE_BULLET_RATIO, enemy.age);
  }
  events.push({ type: 'kill' });
}

// 적에게 한꺼번에 큰 피해 (필살기, special.ts). 방패는 무시하고 피해 1마다 때린 점수를 준다
export function damageEnemy(world: SkyShooterWorld, enemy: Enemy, damage: number, events: SkyShooterEvent[]): void {
  'worklet';
  const dealt = Math.min(enemy.hp, damage);
  world.score += dealt * HIT_POINTS;
  enemy.hp -= dealt;
  enemy.flash = FLASH_SECONDS;
  enemy.shieldHp = 0;
  if (enemy.hp <= 0) destroyEnemy(world, enemy, events);
}

// 방패기 방패가 이 총알을 막는지: 방패가 남아 있고 총알이 가운데 범위로 왔을 때
function shieldBlocks(enemy: Enemy, bullet: Bullet): boolean {
  'worklet';
  return enemy.kind === 'shield' && enemy.shieldHp > 0 && Math.abs(bullet.x - enemy.x) <= SHIELD_HALF_WIDTH;
}

// 내 총알이 적이나 보스에 맞았는지
export function checkPlayerBullets(world: SkyShooterWorld, events: SkyShooterEvent[]): void {
  'worklet';
  const remaining: Bullet[] = [];

  for (const bullet of world.playerBullets) {
    const box = bulletBox(bullet);
    let used = false;

    for (const enemy of world.enemies) {
      if (enemy.hp <= 0 || !boxesOverlap(box, enemyBox(enemy))) continue;
      used = true;
      world.score += HIT_POINTS;
      chargeSpecial(world, SPECIAL_PER_HIT, events);
      if (shieldBlocks(enemy, bullet)) {
        // 방패가 대신 맞는다. 다 깎이면 깨지는 고리
        enemy.shieldHp -= 1;
        spark(world, bullet.x, bullet.y);
        if (enemy.shieldHp <= 0) spawnRing(world.rings, enemy.x, enemy.y + 14, 30, SHIELD_BREAK_COLOR, 0.3, 3);
        break;
      }
      enemy.hp -= 1;
      enemy.flash = FLASH_SECONDS;
      if (enemy.hp <= 0) {
        destroyEnemy(world, enemy, events);
      } else {
        spark(world, bullet.x, bullet.y);
      }
      break;
    }

    if (!used && hitBossWithBullet(world, bullet, box, events)) {
      used = true;
      chargeSpecial(world, SPECIAL_PER_HIT, events);
    }

    if (!used) remaining.push(bullet);
  }
  // 이번에 격추된 적은 뺀다 (보스를 깨면 이미 비워졌다)
  world.enemies = world.enemies.filter((enemy) => enemy.hp > 0);
  world.playerBullets = world.phase === 'cleared' ? [] : remaining;
}

// 내 비행기가 맞았다: 하트와 점수, 공격 단계를 하나씩 줄이고(1단계 아래로는 안 내려감),
// 반격할 수 있게 필살기 게이지를 크게 채운다. 화면의 적 총알을 지워 숨 돌릴 틈을 준다
function hurtPlayer(world: SkyShooterWorld, events: SkyShooterEvent[]): void {
  'worklet';
  const { x, y } = world.player;
  world.hits += 1;
  world.hearts -= 1;
  world.score = Math.max(0, world.score - HIT_PENALTY);
  world.power = Math.max(MIN_POWER, world.power - 1);
  world.heartCooldown = HEART_DROP_COOLDOWN_SECONDS;
  if (world.hearts > 0) chargeSpecial(world, SPECIAL_PER_HURT, events);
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
    world.items = [];
    explode(world, x, y, '#3c87f7', 3);
    events.push({ type: 'fail' });
  } else {
    events.push({ type: 'hit', hearts: world.hearts, power: world.power });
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

  // 보스 몸체 (분열형 조각, 레이저형 광선 포함)
  if (bossTouches(world, playerCircle)) hurtPlayer(world, events);
}
