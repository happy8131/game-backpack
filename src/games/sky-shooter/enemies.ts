import { updateEnemyBehavior } from './enemy-behaviors';
import { updateEnemyFire } from './enemy-fire';
import { ENEMY_KINDS, SKY_WORLD_SIZE } from './physics';
import type { Spawn } from './waves';
import type { Enemy, SkyShooterWorld } from './world';

// 적 무리: 시각에 맞춰 내보내기(보스 전 무리, 보스전 부하), 움직이고 쏘게 하기, 화면 밖으로 나간 적 정리 (worklet)

// 곡선 진입은 90도 + 조금 더 돌아서 들어온 쪽으로 살짝 휘어 나간다
const SWOOP_TOTAL_TURN = Math.PI / 2 + 0.35;
const LOOP_TOTAL_TURN = Math.PI * 2;
// 화면 밖으로 이만큼 나가면 지운다
const OFFSCREEN_MARGIN = 70;

// 등장 정보로 적 하나를 내보낸다
function pushEnemy(world: SkyShooterWorld, spawn: Spawn): void {
  'worklet';
  world.enemies.push({
    kind: spawn.kind,
    path: spawn.path,
    x: spawn.x,
    y: spawn.y,
    heading: spawn.heading,
    // 중간 보스는 흔들리는 쪽을 번갈아 (이웃끼리 부딪혀 보이지 않게)
    dir: spawn.kind === 'elite' ? (world.enemies.length % 2 === 0 ? 1 : -1) : spawn.dir,
    turnLeft: spawn.path === 'swoop' ? SWOOP_TOTAL_TURN : spawn.path === 'loop' ? LOOP_TOTAL_TURN : 0,
    hp: ENEMY_KINDS[spawn.kind].hp,
    age: 0,
    // 화면에 들어온 뒤 곧 첫 발 (한꺼번에 쏘지 않게 조금씩 다르게). 중간 보스는 들어오는 순간 바로
    fireTimer: spawn.kind === 'elite' ? 0 : world.config.enemyFireInterval * (0.15 + Math.random() * 0.45),
    flash: 0,
    state: 'move',
    stateTime: 0,
    holdY: spawn.holdY,
    aimX: spawn.x,
    aimY: spawn.y,
    shots: 0,
  });
}

// 시각이 된 적을 내보낸다 (보스 전 무리)
export function spawnEnemies(world: SkyShooterWorld): void {
  'worklet';
  while (world.nextSpawn < world.spawns.length && world.spawns[world.nextSpawn].time <= world.playTime) {
    pushEnemy(world, world.spawns[world.nextSpawn]);
    world.nextSpawn += 1;
  }
}

// 보스전 부하: 보스가 자리를 잡은 뒤부터 시간을 재서 내보낸다
export function spawnMinions(world: SkyShooterWorld, dt: number): void {
  'worklet';
  if (!world.boss || world.boss.entering) return;
  world.bossTime += dt;
  while (
    world.nextMinion < world.minionSpawns.length &&
    world.minionSpawns[world.nextMinion].time <= world.bossTime
  ) {
    pushEnemy(world, world.minionSpawns[world.nextMinion]);
    world.nextMinion += 1;
  }
}

function isOffscreen(enemy: Enemy): boolean {
  'worklet';
  const { width, height } = SKY_WORLD_SIZE;
  if (enemy.x < -OFFSCREEN_MARGIN || enemy.x > width + OFFSCREEN_MARGIN) return true;
  if (enemy.y > height + OFFSCREEN_MARGIN) return true;
  // 위로 빠져나간 적 (막 나온 적은 아직 화면 위에 있으므로 조금 지난 뒤부터 본다)
  return enemy.age > 1.5 && enemy.y < -OFFSCREEN_MARGIN;
}

// 적을 움직이고 쏘게 한 뒤, 화면 밖으로 나간 적은 뺀다
export function updateEnemies(world: SkyShooterWorld, dt: number): void {
  'worklet';
  const alive: Enemy[] = [];
  for (const enemy of world.enemies) {
    enemy.age += dt;
    enemy.flash = Math.max(0, enemy.flash - dt);
    updateEnemyBehavior(world, enemy, dt);
    updateEnemyFire(world, enemy, dt);
    if (!isOffscreen(enemy)) alive.push(enemy);
  }
  world.enemies = alive;
}

// 무리가 다 나왔고 화면에 남은 적도 없는지 (보스 차례)
export function wavesFinished(world: SkyShooterWorld): boolean {
  'worklet';
  return world.nextSpawn >= world.spawns.length && world.enemies.length === 0;
}
