import { spawnBurst } from '../action/particles';
import { spawnRing } from '../action/rings';
import { blastBoss } from './boss-combat';
import { damageEnemy } from './combat';
import {
  SHAKE_SECONDS,
  SPECIAL_BOSS_RATIO,
  SPECIAL_ENEMY_DAMAGE,
  SPECIAL_FLASH_SECONDS,
  SPECIAL_INVINCIBLE_SECONDS,
  SPECIAL_PART_DAMAGE,
} from './physics';
import { isSpecialReady } from './special-gauge';
import type { SkyShooterEvent, SkyShooterWorld } from './world';

// 필살기 쓰기 (worklet, 2026-12-18 결정): 게이지가 가득일 때 필살기 버튼을 누르면 한 번.
// 모든 적과 보스에 큰 피해 → 화면의 적 총알을 모두 지움 → 잠깐 무적. 쓰면 게이지는 0부터 다시 모은다

const BULLET_POP_COLORS = ['#ffffff', '#ffe066'] as const;
// 지워지는 적 총알 자리에 불똥을 뿌릴 최대 개수 (너무 많으면 느려짐)
const MAX_BULLET_POPS = 40;

// 지워지는 적 총알 자리마다 작은 불똥
function popEnemyBullets(world: SkyShooterWorld): void {
  'worklet';
  const bullets = world.enemyBullets;
  const step = Math.max(1, Math.ceil(bullets.length / MAX_BULLET_POPS));
  for (let i = 0; i < bullets.length; i += step) {
    spawnBurst(world.particles, {
      x: bullets[i].x, y: bullets[i].y, count: 2, colors: BULLET_POP_COLORS,
      speed: 90, upward: false, size: 3, life: 0.3, gravity: false,
    });
  }
  world.enemyBullets = [];
}

// 이번 프레임에 필살기 버튼이 눌렸으면(presses > 0) 쓴다. 게이지가 덜 찼으면 아무 일도 없다
export function triggerSpecial(world: SkyShooterWorld, presses: number, events: SkyShooterEvent[]): void {
  'worklet';
  if (presses <= 0 || world.phase !== 'running' || !isSpecialReady(world)) return;
  world.special = 0;
  const { x, y } = world.player;

  // 모든 적에 큰 피해 (방패도 무시)
  for (const enemy of world.enemies) {
    if (enemy.hp > 0) damageEnemy(world, enemy, SPECIAL_ENEMY_DAMAGE, events);
  }
  world.enemies = world.enemies.filter((enemy) => enemy.hp > 0);

  // 보스: 최대 체력의 일정 비율 (보스를 깨면 판이 끝난다)
  if (world.boss) {
    blastBoss(world, Math.ceil(world.boss.maxHp * SPECIAL_BOSS_RATIO), SPECIAL_PART_DAMAGE, events);
  }

  // 부서진 기뢰가 뿌린 총알까지 함께 지운다
  popEnemyBullets(world);

  world.invincible = Math.max(world.invincible, SPECIAL_INVINCIBLE_SECONDS);
  world.specialGuard = SPECIAL_INVINCIBLE_SECONDS;
  world.specialFlash = SPECIAL_FLASH_SECONDS;
  world.shake = SHAKE_SECONDS * 1.5;
  spawnRing(world.rings, x, y, 420, '#ffffff', 0.6, 8);
  spawnRing(world.rings, x, y, 260, '#ffe066', 0.45, 5);
  events.push({ type: 'special' });
}
