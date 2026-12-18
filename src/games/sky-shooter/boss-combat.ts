import { shrinkBox, type Box, type Circle } from '../action/collision';
import { spawnConfetti } from '../action/particles';
import { spawnRing } from '../action/rings';
import { bossHitTarget, bossTouchesPlayer, onBossBlocked } from './bosses/dispatch';
import { BOSS_BLOCKED, BOSS_BODY, BOSS_MISS } from './bosses/types';
import { explode, RING_COLOR, spark } from './combat-effects';
import { BOSS_SIZES, ENEMY_KINDS, FLASH_SECONDS, SHAKE_SECONDS, SKY_WORLD_SIZE } from './physics';
import { bossBonus, HIT_POINTS } from './scoring';
import type { Boss, BossPart, Bullet, SkyShooterEvent, SkyShooterWorld } from './world';

// 보스 충돌 처리 (worklet): 내 총알 → 보스 몸체·부품(포대, 분열 조각)·보호막, 보스 격파, 내 비행기가 보스에 닿았는지

const CONFETTI_COLORS = ['#e5484d', '#ffd23f', '#3c87f7', '#30a46c', '#f76b15', '#8e4ec6'] as const;
// 판정을 그림보다 이만큼 작게 한다
const BOSS_HIT_INSET = 9;

export function bossBox(boss: Boss): Box {
  'worklet';
  const { width, height } = BOSS_SIZES[boss.kind];
  return shrinkBox({ x: boss.x - width / 2, y: boss.y - height / 2, width, height }, BOSS_HIT_INSET);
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
  world.items = [];
  world.shake = SHAKE_SECONDS * 2;
  world.phase = 'cleared';
  spawnConfetti(world.particles, SKY_WORLD_SIZE.width, CONFETTI_COLORS);
  events.push({ type: 'clear', hits: world.hits, score: world.score });
}

// 부품이 부서졌다: 보너스 점수, 폭발과 흔들림 (단계 변화는 boss.ts가 다음 프레임에 본다)
function destroyPart(world: SkyShooterWorld, part: BossPart, events: SkyShooterEvent[]): void {
  'worklet';
  world.score += part.bonus;
  explode(world, part.x, part.y, '#ffd23f', 1.8);
  spawnRing(world.rings, part.x, part.y, 70, RING_COLOR, 0.4, 4);
  world.shake = SHAKE_SECONDS;
  events.push({ type: 'bossPartDown' });
}

// 내 총알 하나가 보스에 맞았는지 처리한다. 총알을 썼으면 true
export function hitBossWithBullet(world: SkyShooterWorld, bullet: Bullet, box: Box, events: SkyShooterEvent[]): boolean {
  'worklet';
  const boss = world.boss;
  if (!boss || boss.entering || world.phase !== 'running') return false;
  const target = bossHitTarget(boss, box, bossBox(boss));
  if (target === BOSS_MISS) return false;
  if (target === BOSS_BLOCKED) {
    onBossBlocked(world, boss, bullet, events);
    return true;
  }
  world.score += HIT_POINTS;
  spark(world, bullet.x, bullet.y);
  if (target === BOSS_BODY) {
    boss.hp -= 1;
    boss.flash = FLASH_SECONDS;
  } else {
    const part = boss.parts[target];
    part.hp -= 1;
    part.flash = FLASH_SECONDS;
    // 분열형 조각은 보스 체력도 함께 준다
    if (part.linked) boss.hp -= 1;
    if (part.hp <= 0) destroyPart(world, part, events);
  }
  if (boss.hp <= 0) defeatBoss(world, events);
  return true;
}

// 필살기가 보스에 준 피해 (special.ts): 남은 부품마다 partDamage, 몸체가 열려 있으면 bodyDamage.
// 모함형 보호막이 켜져 있으면 몸체는 막히고 포대만 맞는다. 피해 1마다 때린 점수를 준다
export function blastBoss(world: SkyShooterWorld, bodyDamage: number, partDamage: number, events: SkyShooterEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (!boss || boss.entering || world.phase !== 'running') return;
  for (const part of boss.parts) {
    if (part.hp <= 0) continue;
    const damage = Math.min(part.hp, partDamage);
    part.hp -= damage;
    part.flash = FLASH_SECONDS;
    world.score += damage * HIT_POINTS;
    if (part.linked) boss.hp -= damage;
    if (part.hp <= 0) destroyPart(world, part, events);
  }
  // 몸체 가운데에 작은 상자를 대 보고 몸체가 맞는 곳인지 본다 (갈라진 분열형은 몸체가 없음)
  const body = bossBox(boss);
  const probe = { x: boss.x - 4, y: boss.y - 4, width: 8, height: 8 };
  if (bossHitTarget(boss, probe, body) === BOSS_BODY) {
    const damage = Math.min(boss.hp, bodyDamage);
    boss.hp -= damage;
    boss.flash = FLASH_SECONDS;
    world.score += damage * HIT_POINTS;
  }
  if (boss.hp <= 0) defeatBoss(world, events);
}

// 내 비행기가 보스 몸체(분열형 조각, 레이저형 광선 포함)에 닿았는지
export function bossTouches(world: SkyShooterWorld, player: Circle): boolean {
  'worklet';
  const boss = world.boss;
  return boss !== null && bossTouchesPlayer(boss, player, bossBox(boss));
}
