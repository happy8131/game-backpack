import { boxesOverlap, shrinkBox, type Box } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { knockDown } from './damage';
import {
  BAT_WARN_SECONDS,
  BEE_WAVE,
  ENEMY_GRAVITY,
  ENEMY_SPECS,
  ENEMY_STEP_UP,
  FROG_HOP_SPEED,
  FISH_LEAP_SPEED,
  FISH_UNDER_SECONDS,
  FROG_REST_SECONDS,
  GUST_PUSH,
  type EnemyKind,
} from './enemy-specs';
import { groundTopAt } from './ground';
import { PLAYER_SIZE, RUNNER_WORLD_SIZE, SCREEN_LEFT_MARGIN } from './physics';
import { getPlayerBox, playerScreenX } from './player';
import { addScorePopup } from './score-popups';
import type { RunnerEvent, RunnerWorld } from './world';

// 적 (worklet, 2026-12-20 18-5c): 화면에 들어오면 움직이기 시작한다. 닿으면 쓰러짐(바람 정령은 뒤로 밀기만),
// 물풍선으로 잡는다(딱정벌레는 두 번). 번개 운동화로 닿으면 잡힌다. 배치는 enemy-plan.ts, 그리기는 draw-enemies.ts

export type EnemyState = 'waiting' | 'active' | 'dead' | 'gone';

export type Enemy = {
  kind: EnemyKind;
  // 왼쪽 끝(코스 좌표)과 위쪽 끝(화면 높이), 처음 높이(날기용), 속도
  x: number;
  y: number;
  baseY: number;
  vx: number;
  vy: number;
  hp: number;
  state: EnemyState;
  // 개구리 쉬는 시간, 마지막으로 맞은 시각(번쩍임), 죽어서 떨어질 때 회전, 움직임 어긋남(여럿이 똑같이 움직이지 않게)
  timer: number;
  hitTime: number;
  spin: number;
  phase: number;
};

const HIT_INSET = 3;
// 경고 중 박쥐가 기다리는 곳 (화면 왼쪽 끝에서 더 밖)
const BAT_WAIT_MARGIN = 40;
const DEAD_COLORS = ['#ffffff', '#ffd23f', '#7cc4f5'] as const;
const HIT_COLORS = ['#ffffff', '#e5484d', '#ffd23f'] as const;

// 물고기가 물속에 숨어 있는지 (숨어 있으면 맞지도 닿지도 않는다)
export function fishHidden(enemy: Enemy): boolean {
  'worklet';
  return enemy.kind === 'fish' && enemy.vy >= 0 && enemy.y >= enemy.baseY;
}

export function enemyBox(enemy: Enemy): Box {
  'worklet';
  const spec = ENEMY_SPECS[enemy.kind];
  return { x: enemy.x, y: enemy.y, width: spec.width, height: spec.height };
}

// 화면에 들어올 차례인지 (박쥐는 사람이 그 자리를 지나면 화면 왼쪽 뒤에서 나타난다)
function activate(world: RunnerWorld, enemy: Enemy, events: RunnerEvent[] | null): void {
  'worklet';
  const spec = ENEMY_SPECS[enemy.kind];
  if (enemy.kind === 'bat') {
    if (world.distance < enemy.x) return;
    // 바로 날아오지 않고 BAT_WARN_SECONDS 동안 화면 왼쪽 밖에서 기다린다 (그동안 경고 표시·소리)
    enemy.x = world.scroll - spec.width - BAT_WAIT_MARGIN;
    enemy.y = world.player.y - PLAYER_SIZE.height - 30;
    enemy.vx = spec.speed;
    enemy.timer = BAT_WARN_SECONDS;
    enemy.state = 'active';
    if (events) events.push({ type: 'batWarn' });
    return;
  }
  if (enemy.x - world.scroll < RUNNER_WORLD_SIZE.width + 30) {
    enemy.state = 'active';
    // 물고기는 여럿이 같이 뛰지 않게 기다리는 시간을 어긋나게
    enemy.timer = enemy.kind === 'fish' ? FISH_UNDER_SECONDS * (0.4 + enemy.phase * 0.6) : FROG_REST_SECONDS * 0.5;
  }
}

// 땅 위를 걷기: 앞이 구덩이·물이거나 높은 턱이면 돌아선다
function walk(world: RunnerWorld, enemy: Enemy, dt: number): void {
  'worklet';
  const spec = ENEMY_SPECS[enemy.kind];
  const next = enemy.x + enemy.vx * dt;
  const front = enemy.vx < 0 ? next : next + spec.width;
  const here = groundTopAt(world.ground, enemy.x + spec.width / 2);
  const ahead = groundTopAt(world.ground, front);
  if (ahead === null || (here !== null && here - ahead > ENEMY_STEP_UP)) {
    enemy.vx = -enemy.vx;
    return;
  }
  enemy.x = next;
  const ground = groundTopAt(world.ground, enemy.x + spec.width / 2);
  if (ground !== null) enemy.y = ground - spec.height - (enemy.kind === 'gust' ? 4 + Math.sin(world.time * 3 + enemy.phase) * 3 : 0);
}

// 개구리: 땅에서 쉬다가 사람 쪽으로 폴짝
function hop(world: RunnerWorld, enemy: Enemy, dt: number): void {
  'worklet';
  const spec = ENEMY_SPECS[enemy.kind];
  if (enemy.vy === 0) {
    enemy.timer -= dt;
    if (enemy.timer > 0) return;
    const toward = world.distance + PLAYER_SIZE.width / 2 < enemy.x + spec.width / 2 ? -1 : 1;
    enemy.vx = toward * spec.speed;
    enemy.vy = -FROG_HOP_SPEED;
  }
  enemy.vy += ENEMY_GRAVITY * dt;
  enemy.x += enemy.vx * dt;
  enemy.y += enemy.vy * dt;
  const ground = groundTopAt(world.ground, enemy.x + spec.width / 2);
  if (enemy.vy > 0 && ground !== null && enemy.y + spec.height >= ground && enemy.y + spec.height - ground < 30) {
    enemy.y = ground - spec.height;
    enemy.vy = 0;
    enemy.timer = FROG_REST_SECONDS;
  }
}

// 물고기: 물속에서 기다리다(마지막 FISH_WARN_SECONDS는 물보라) 곧게 튀어 올랐다가 다시 물속으로
function leap(enemy: Enemy, dt: number): void {
  'worklet';
  // 물속 판정은 높이로 한다 (꼭대기에서 세로 속도가 딱 0이 되는 순간과 헷갈리지 않게)
  if (enemy.y >= enemy.baseY && enemy.vy >= 0) {
    enemy.timer -= dt;
    if (enemy.timer > 0) return;
    enemy.vy = -FISH_LEAP_SPEED;
  }
  enemy.vy += ENEMY_GRAVITY * dt;
  enemy.y += enemy.vy * dt;
  if (enemy.vy > 0 && enemy.y >= enemy.baseY) {
    enemy.y = enemy.baseY;
    enemy.vy = 0;
    enemy.timer = FISH_UNDER_SECONDS;
  }
}

function moveEnemy(world: RunnerWorld, enemy: Enemy, dt: number): void {
  'worklet';
  switch (enemy.kind) {
    case 'hedgehog':
    case 'beetle':
    case 'gust':
      walk(world, enemy, dt);
      break;
    case 'frog':
      hop(world, enemy, dt);
      break;
    case 'fish':
      leap(enemy, dt);
      break;
    case 'bee':
      enemy.x += enemy.vx * dt;
      enemy.y = enemy.baseY + Math.sin(world.time * 3 + enemy.phase) * BEE_WAVE;
      break;
    case 'bat': {
      // 경고 중에는 화면 왼쪽 밖에 붙어 기다린다
      if (enemy.timer > 0) {
        enemy.timer -= dt;
        enemy.x = world.scroll - ENEMY_SPECS.bat.width - BAT_WAIT_MARGIN;
        enemy.y += (world.player.y - PLAYER_SIZE.height - 4 - enemy.y) * Math.min(1, dt * 3);
        break;
      }
      // 사람 머리 높이를 천천히 따라가며 앞으로 날아간다
      enemy.x += enemy.vx * dt;
      const target = world.player.y - PLAYER_SIZE.height - 4;
      enemy.y += (target - enemy.y) * Math.min(1, dt * 1.5);
      break;
    }
  }
}

// 적 움직이기 (달리는 중·쓰러져 있는 동안·결승선 뒤)
export function updateEnemies(world: RunnerWorld, dt: number, events: RunnerEvent[] | null = null): void {
  'worklet';
  for (const enemy of world.enemies) {
    if (enemy.state === 'gone') continue;
    if (enemy.state === 'waiting') {
      activate(world, enemy, events);
      continue;
    }
    if (enemy.state === 'dead') {
      enemy.vy += ENEMY_GRAVITY * dt;
      enemy.x += enemy.vx * dt;
      enemy.y += enemy.vy * dt;
      enemy.spin += 10 * dt;
      if (enemy.y > world.camera + RUNNER_WORLD_SIZE.height + 60) enemy.state = 'gone';
      continue;
    }
    moveEnemy(world, enemy, dt);
    const screenX = enemy.x - world.scroll;
    const spec = ENEMY_SPECS[enemy.kind];
    if (screenX + spec.width < -80 || screenX > RUNNER_WORLD_SIZE.width + 200 || enemy.y > world.camera + RUNNER_WORLD_SIZE.height + 60) {
      enemy.state = 'gone';
    }
  }
}

// 잡힘: 뒤집혀 튀어 오르며 떨어지고 점수
export function defeatEnemy(world: RunnerWorld, enemy: Enemy, events: RunnerEvent[]): void {
  'worklet';
  const spec = ENEMY_SPECS[enemy.kind];
  enemy.state = 'dead';
  enemy.vy = -320;
  enemy.vx = enemy.x > world.distance ? 60 : -60;
  world.score += spec.points;
  spawnBurst(world.particles, {
    x: enemy.x + spec.width / 2 - world.scroll, y: enemy.y + spec.height / 2, count: 12, colors: DEAD_COLORS,
    speed: 200, upward: true, size: 4, life: 0.4, gravity: true,
  });
  events.push({ type: 'smash', score: world.score });
}

// 물풍선이 닿았는지 (코스 좌표 원). 닿았으면 체력을 깎고 true
export function hitEnemyAt(world: RunnerWorld, x: number, y: number, radius: number, events: RunnerEvent[]): boolean {
  'worklet';
  for (const enemy of world.enemies) {
    if (enemy.state !== 'active' || ENEMY_SPECS[enemy.kind].hp === 0 || fishHidden(enemy)) continue;
    const box = enemyBox(enemy);
    if (x + radius < box.x || x - radius > box.x + box.width || y + radius < box.y || y - radius > box.y + box.height) continue;
    enemy.hp -= 1;
    enemy.hitTime = world.time;
    if (enemy.hp <= 0) defeatEnemy(world, enemy, events);
    else events.push({ type: 'enemyHit' });
    return true;
  }
  return false;
}

// 사람과 닿았는지: 번개 운동화면 잡고, 바람 정령은 뒤로 밀고, 나머지는 쓰러짐
export function checkEnemies(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  const body = shrinkBox(getPlayerBox(world), HIT_INSET);
  const bodyCourse: Box = { x: world.distance + HIT_INSET, y: body.y, width: body.width, height: body.height };
  for (const enemy of world.enemies) {
    if (enemy.state !== 'active' || fishHidden(enemy)) continue;
    if (!boxesOverlap(bodyCourse, shrinkBox(enemyBox(enemy), HIT_INSET))) continue;
    if (world.shoes > 0) {
      // 번개 운동화로 잡으면 점수만 오르고(에너지는 안 참) 그 자리에 점수를 띄운다 (2026-12-20 사용자 결정)
      defeatEnemy(world, enemy, events);
      addScorePopup(world, enemy.x + ENEMY_SPECS[enemy.kind].width / 2, enemy.y - 8, ENEMY_SPECS[enemy.kind].points);
      continue;
    }
    if (enemy.kind === 'gust') {
      world.distance = Math.max(world.scroll + SCREEN_LEFT_MARGIN, 0, world.distance - GUST_PUSH * dt);
      continue;
    }
    if (world.invincible > 0) continue;
    knockDown(world, events, 'hit', playerScreenX(world) + PLAYER_SIZE.width, world.player.y - PLAYER_SIZE.height / 2, HIT_COLORS);
    return;
  }
}
