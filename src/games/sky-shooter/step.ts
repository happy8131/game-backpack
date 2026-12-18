import { updateParticles } from '../action/particles';
import { updateRings } from '../action/rings';
import type { TouchInput } from '../action/touch-input';
import { createBoss, updateBoss } from './boss';
import { markBulletTier, moveBullets } from './bullets';
import { checkPlayerBullets, checkPlayerHit } from './combat';
import { spawnEnemies, spawnMinions, updateEnemies, wavesFinished } from './enemies';
import { updateItems } from './items';
import { BOSS_WARNING_SECONDS, BULLET_TIER } from './physics';
import { autoFire, movePlayer } from './player';
import { triggerSpecial } from './special';
import type { SkyShooterEvent, SkyShooterWorld } from './world';

// 클리어 뒤 내 비행기가 위로 날아 나가는 속도
const EXIT_SPEED = 320;

// 적 무리가 끝나면 경고를 띄우고, 경고가 끝나면 보스를 내보낸다
function updateBossEntry(world: SkyShooterWorld, dt: number, events: SkyShooterEvent[]): void {
  'worklet';
  if (world.boss) return;
  if (world.bossWarning > 0) {
    world.bossWarning -= dt;
    if (world.bossWarning <= 0) world.boss = createBoss(world);
    return;
  }
  if (wavesFinished(world)) {
    world.bossWarning = BOSS_WARNING_SECONDS;
    events.push({ type: 'bossWarning' });
  }
}

// 보스를 움직이고 쏘게 한 뒤, 이번에 보스가 쏜 총알에 보스 등급을 붙인다
// (보스가 단계를 올리며 화면 총알을 비웠으면 남은 총알이 모두 새로 쏜 것)
function updateBossAndMark(world: SkyShooterWorld, dt: number, events: SkyShooterEvent[]): void {
  'worklet';
  const before = world.enemyBullets;
  const count = before.length;
  updateBoss(world, dt, events);
  markBulletTier(world.enemyBullets, world.enemyBullets === before ? count : 0, BULLET_TIER.boss);
}

// 비행기 슈팅 한 프레임
export function stepSkyShooter(
  world: SkyShooterWorld,
  dt: number,
  touch: TouchInput,
  events: SkyShooterEvent[]
): void {
  'worklet';
  world.time += dt;
  world.particles = updateParticles(world.particles, dt);
  world.rings = updateRings(world.rings, dt);
  world.muzzle = Math.max(0, world.muzzle - dt);
  world.shake = Math.max(0, world.shake - dt);
  world.invincible = Math.max(0, world.invincible - dt);
  world.specialFlash = Math.max(0, world.specialFlash - dt);
  world.specialGuard = Math.max(0, world.specialGuard - dt);
  world.heartCooldown = Math.max(0, world.heartCooldown - dt);

  switch (world.phase) {
    case 'ready':
      // 처음 손을 대면 비행 시작
      if (touch.presses > 0) {
        world.phase = 'running';
        events.push({ type: 'start' });
      }
      return;

    case 'running':
      world.playTime += dt;
      movePlayer(world, touch);
      autoFire(world, dt, events);
      spawnEnemies(world);
      spawnMinions(world, dt);
      updateEnemies(world, dt);
      updateBossEntry(world, dt, events);
      updateBossAndMark(world, dt, events);
      world.playerBullets = moveBullets(world.playerBullets, dt);
      world.enemyBullets = moveBullets(world.enemyBullets, dt);
      checkPlayerBullets(world, events);
      // 필살기 버튼은 쏘기 버튼 자리(shootPresses)로 들어온다
      triggerSpecial(world, touch.shootPresses, events);
      updateItems(world, dt, events);
      checkPlayerHit(world, events);
      if (world.score !== world.reportedScore) {
        world.reportedScore = world.score;
        events.push({ type: 'score', score: world.score });
      }
      return;

    case 'cleared':
      // 승리 비행: 위로 날아 나간다
      world.player.y -= EXIT_SPEED * dt;
      return;

    case 'failed':
      // 남은 적 총알만 흘러가게 둔다
      world.enemyBullets = moveBullets(world.enemyBullets, dt);
      return;
  }
}
