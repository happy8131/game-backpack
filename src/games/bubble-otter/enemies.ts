import { crabBox, moveCrab } from './enemy-crab';
import { moveDart, moveGull, moveJelly, movePuffer, swimmerBox } from './enemy-swimmers';
import type { Body } from './body';
import type { LevelMap } from './levels';
import { nearestShotLane } from './tiles';
import {
  ANGRY_SPEED_SCALE,
  CRAB_HEIGHT,
  CRAB_SPEED,
  DART_SPEED,
  GULL_SPEED,
  JELLY_SPEED,
  OTTER_HEIGHT,
  PUFFER_SPEED,
  TILE,
} from './physics';
import type { Otter } from './world';

// 적 (worklet): 꽃게(발판을 걷는 적), 해파리·복어·돌진 물고기·갈매기(떠다니는 적)
export type EnemyKind = 'crab' | 'jelly' | 'puffer' | 'dart' | 'gull';

export type Enemy = Body & {
  kind: EnemyKind;
  // 가는 쪽 (1 오른쪽, -1 왼쪽)
  dir: number;
  vx: number;
  // 꽃게가 다음에 뛰어오를 수 있을 때까지 남은 시간
  jumpTimer: number;
  // 꽃게가 발판 끝에 왔을 때 정한 것 (0 아직, -1 돌아섬, 1 떨어짐). 끝을 벗어나면 다시 0
  edge: number;
  // 방울에서 빠져나와 화가 났으면 빨라진다
  angry: boolean;
  // 걷기·흔들림 무늬
  phase: number;
  // 떠다니는 적의 행동 (enemy-swimmers.ts): 상태 번호, 남은 시간, 제 높이
  mode: number;
  timer: number;
  homeY: number;
  // 복어의 출렁임 없는 높이 (제 높이로 옮겨 가는 중간값)
  baseY: number;
};

// 판에 적을 놓을 자리 (칸 단위: 왼쪽에서 column번째 칸, 위에서 row번째 줄).
// 꽃게는 row줄 발판 위에 선다. 복어·돌진 물고기는 row줄 발판에 선 해달이 쏜 방울이 지나가는 높이를 헤엄친다
// (그래야 방울로 가둘 수 있다). 해파리·갈매기는 row줄 바로 위에서 시작해 판 전체를 돌아다닌다
export type EnemySpawn = { kind: EnemyKind; column: number; row: number };

// 발판에 선 해달이 쏜 방울이 지나가는 높이 (발에서 위로, bubbles.ts의 쏘는 높이와 같음)
const SHOT_LANE = OTTER_HEIGHT / 2 + 2;

function baseSpeed(kind: EnemyKind): number {
  'worklet';
  if (kind === 'crab') return CRAB_SPEED;
  if (kind === 'jelly') return JELLY_SPEED;
  if (kind === 'puffer') return PUFFER_SPEED;
  if (kind === 'dart') return DART_SPEED;
  return GULL_SPEED;
}

// 적 하나 만들기 (worklet): x는 가운데, footY는 꽃게면 발, 떠다니는 적이면 몸 가운데 높이
function makeEnemy(kind: EnemyKind, x: number, y: number, dir: number, angry: boolean, seed: number): Enemy {
  'worklet';
  const speed = baseSpeed(kind) * (angry ? ANGRY_SPEED_SCALE : 1);
  return {
    kind,
    x,
    y,
    vy: kind === 'jelly' ? -speed * 0.8 : 0,
    vx: dir * speed,
    grounded: kind === 'crab',
    airTime: 0,
    dir,
    jumpTimer: 1.5 + (seed % 3) * 0.7,
    edge: 0,
    angry,
    phase: seed * 0.9,
    mode: 0,
    timer: 1.5 + (seed % 4) * 0.6,
    homeY: y,
    baseY: y,
  };
}

function spawnY(spawn: EnemySpawn): number {
  const footY = spawn.row * TILE;
  if (spawn.kind === 'crab') return footY;
  if (spawn.kind === 'puffer' || spawn.kind === 'dart') return footY - SHOT_LANE;
  return footY - TILE;
}

export function createEnemy(spawn: EnemySpawn, angry = false): Enemy {
  const x = spawn.column * TILE + TILE / 2;
  const dir = spawn.column < 7 ? 1 : -1;
  return makeEnemy(spawn.kind, x, spawnY(spawn), dir, angry, spawn.column + spawn.row);
}

// 방울에서 빠져나온 적·보스가 부른 부하: 그 자리에서 다시 움직인다 (worklet, 화난 상태).
// 복어·돌진 물고기는 가장 가까운 방울 높이로 천천히 옮겨 가서 헤엄친다
export function releaseEnemy(map: LevelMap, kind: EnemyKind, x: number, y: number): Enemy {
  'worklet';
  const dir = Math.random() < 0.5 ? -1 : 1;
  const enemy = makeEnemy(kind, x, kind === 'crab' ? y + CRAB_HEIGHT / 2 : y, dir, true, Math.floor(x));
  enemy.grounded = false;
  enemy.jumpTimer = 1;
  enemy.timer = 1;
  if (kind === 'puffer' || kind === 'dart') enemy.homeY = nearestShotLane(map, y, SHOT_LANE);
  return enemy;
}

// speedScale: 구간이 뒤로 갈수록 적 전체가 빨라진다 (stages.ts)
export function moveEnemies(map: LevelMap, enemies: Enemy[], otter: Otter, dt: number, speedScale: number): void {
  'worklet';
  const step = dt * speedScale;
  for (const enemy of enemies) {
    if (enemy.kind === 'crab') moveCrab(map, enemy, otter, step);
    else if (enemy.kind === 'jelly') moveJelly(enemy, step);
    else if (enemy.kind === 'puffer') movePuffer(enemy, step);
    else if (enemy.kind === 'dart') moveDart(enemy, otter, step);
    else moveGull(enemy, otter, step);
  }
}

// 적 몸 상자 (부딪힘·가두기 판정)
export function enemyBox(enemy: Enemy): { x: number; y: number; width: number; height: number } {
  'worklet';
  return enemy.kind === 'crab' ? crabBox(enemy) : swimmerBox(enemy);
}

// 방울에 가둘 수 있는지: 부푼 복어는 방울을 튕겨 낸다
export function canTrap(enemy: Enemy): boolean {
  'worklet';
  return !(enemy.kind === 'puffer' && enemy.mode === 1);
}
