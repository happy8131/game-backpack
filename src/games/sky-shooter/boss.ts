import { spawnRing } from '../action/rings';
import {
  BOSS_SPECS,
  bossAttack,
  bossStage,
  bossStreamArms,
  onBossStage,
  setupBoss,
  updateBossMotion,
} from './bosses/dispatch';
import { updateBurst, updateStream } from './bosses/patterns';
import { BOSS_ENTER_SPEED, BOSS_SIZES, BOSS_STOP_Y, SHAKE_SECONDS, SKY_WORLD_SIZE } from './physics';
import type { Boss, SkyShooterEvent, SkyShooterWorld } from './world';

// 보스 공통 흐름 (worklet): 등장, 좌우 이동, 단계 변화, 공격 간격.
// 보스마다 다른 공격·움직임·부품은 bosses/<보스>.ts, 종류별로 나눠 보내는 곳은 bosses/dispatch.ts.

// 단계가 오를수록 공격 간격이 짧아진다
const STAGE_FIRE_RATIO = [1, 0.85, 0.75, 0.7];

const RAGE_RING_COLOR = '#ff5d5d';

export function createBoss(world: SkyShooterWorld): Boss {
  'worklet';
  const { kind, hp } = world.config.boss;
  const boss: Boss = {
    kind,
    x: SKY_WORLD_SIZE.width / 2,
    y: -BOSS_SIZES[kind].height / 2,
    hp,
    maxHp: hp,
    age: 0,
    // 자리를 잡는 순간 바로 첫 공격 (2026-12-15: 쏘기 전에 너무 많이 맞는다는 의견)
    fireTimer: 0,
    flash: 0,
    shotCount: 0,
    entering: true,
    stage: 1,
    burstLeft: 0,
    burstTimer: 0,
    streamTimer: 0,
    laserTimer: 0,
    laserSide: -1,
    parts: [],
    launchTimer: 0,
    hangarOpen: 0,
    shieldFlash: 0,
    blockedHits: 0,
  };
  setupBoss(boss);
  return boss;
}

// 단계가 오르면: 화면의 적 총알을 지우고 충격파와 흔들림으로 알린 뒤, 쉬지 않고 바로 새 공격을 시작한다
// (2026-12-15: 단계가 바뀔 때 멈칫하는 틈을 없애 달라는 의견)
function checkRage(world: SkyShooterWorld, boss: Boss, events: SkyShooterEvent[]): void {
  'worklet';
  const next = bossStage(boss);
  if (next <= boss.stage) return;
  boss.stage = next;
  boss.burstLeft = 0;
  boss.shotCount = 0;
  boss.fireTimer = 0;
  boss.laserTimer = 0;
  world.enemyBullets = [];
  world.shake = SHAKE_SECONDS;
  onBossStage(world, boss);
  spawnRing(world.rings, boss.x, boss.y, 150, RAGE_RING_COLOR, 0.6, 5);
  events.push({ type: 'bossRage' });
}

export function updateBoss(world: SkyShooterWorld, dt: number, events: SkyShooterEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  boss.flash = Math.max(0, boss.flash - dt);
  for (const part of boss.parts) part.flash = Math.max(0, part.flash - dt);

  // 위에서 내려와 자리를 잡는다
  if (boss.entering) {
    boss.y += BOSS_ENTER_SPEED * dt;
    if (boss.y >= BOSS_STOP_Y) {
      boss.y = BOSS_STOP_Y;
      boss.entering = false;
      if (boss.kind === 'carrier') events.push({ type: 'carrierHint' });
    }
    // 부품(모함형 포대)도 함께 내려온다
    updateBossMotion(world, boss, boss.x, 0, events);
    return;
  }

  boss.age += dt;
  const sway = BOSS_SPECS[boss.kind].sway;
  const swayX = SKY_WORLD_SIZE.width / 2 + Math.sin(boss.age * sway.speed) * sway.amplitude;

  checkRage(world, boss, events);

  // 레이저형은 레이저가 켜져 있는 동안 다른 공격을 쉰다
  if (updateBossMotion(world, boss, swayX, dt, events)) return;

  updateBurst(world, boss, dt);
  updateStream(world, boss, bossStreamArms(boss), dt);
  boss.fireTimer -= dt;
  if (boss.fireTimer <= 0) {
    bossAttack(world, boss);
    boss.fireTimer = world.config.boss.fireInterval * STAGE_FIRE_RATIO[boss.stage - 1];
  }
}
