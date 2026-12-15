import { spawnRing } from '../action/rings';
import { bossAttack, updateBossStreams } from './boss-patterns';
import {
  BOSS_ENTER_SPEED,
  BOSS_SIZES,
  BOSS_STOP_Y,
  SHAKE_SECONDS,
  SKY_WORLD_SIZE,
  type BossKind,
} from './physics';
import type { Boss, SkyShooterEvent, SkyShooterWorld } from './world';

// 보스: 등장, 좌우 이동, 체력에 따른 단계 변화, 공격 간격 (worklet). 공격 모양은 boss-patterns.ts.

// 종류별 좌우 이동 폭과 빠르기
const SWAY: Record<BossKind, { amplitude: number; speed: number }> = {
  cannon: { amplitude: 100, speed: 0.8 },
  spinner: { amplitude: 80, speed: 0.6 },
  twin: { amplitude: 110, speed: 1.1 },
  fortress: { amplitude: 70, speed: 0.5 },
};

// 단계 수: 최종 보스는 3단계, 나머지는 2단계 (체력을 똑같이 나눠 단계가 오른다)
const STAGE_COUNT: Record<BossKind, number> = { cannon: 2, spinner: 2, twin: 2, fortress: 3 };
// 단계가 오를수록 공격 간격이 짧아진다
const STAGE_FIRE_RATIO = [1, 0.85, 0.75];

const RAGE_RING_COLOR = '#ff5d5d';

export function createBoss(world: SkyShooterWorld): Boss {
  'worklet';
  const { kind, hp } = world.config.boss;
  return {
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
  };
}

// 남은 체력으로 정해지는 단계
function stageForHp(boss: Boss): number {
  'worklet';
  const count = STAGE_COUNT[boss.kind];
  const lost = 1 - boss.hp / boss.maxHp;
  return Math.min(count, 1 + Math.floor(lost * count));
}

// 단계가 오르면: 화면의 적 총알을 지우고 충격파와 흔들림으로 알린 뒤, 쉬지 않고 바로 새 공격을 시작한다
// (2026-12-15: 단계가 바뀔 때 멈칫하는 틈을 없애 달라는 의견)
function checkRage(world: SkyShooterWorld, boss: Boss, events: SkyShooterEvent[]): void {
  'worklet';
  const next = stageForHp(boss);
  if (next <= boss.stage) return;
  boss.stage = next;
  boss.burstLeft = 0;
  boss.shotCount = 0;
  boss.fireTimer = 0;
  world.enemyBullets = [];
  world.shake = SHAKE_SECONDS;
  spawnRing(world.rings, boss.x, boss.y, 150, RAGE_RING_COLOR, 0.6, 5);
  events.push({ type: 'bossRage' });
}

export function updateBoss(world: SkyShooterWorld, dt: number, events: SkyShooterEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  boss.flash = Math.max(0, boss.flash - dt);

  // 위에서 내려와 자리를 잡는다
  if (boss.entering) {
    boss.y += BOSS_ENTER_SPEED * dt;
    if (boss.y >= BOSS_STOP_Y) {
      boss.y = BOSS_STOP_Y;
      boss.entering = false;
    }
    return;
  }

  boss.age += dt;
  const sway = SWAY[boss.kind];
  boss.x = SKY_WORLD_SIZE.width / 2 + Math.sin(boss.age * sway.speed) * sway.amplitude;

  checkRage(world, boss, events);

  updateBossStreams(world, boss, dt);
  boss.fireTimer -= dt;
  if (boss.fireTimer <= 0) {
    bossAttack(world, boss);
    boss.fireTimer = world.config.boss.fireInterval * STAGE_FIRE_RATIO[boss.stage - 1];
  }
}
