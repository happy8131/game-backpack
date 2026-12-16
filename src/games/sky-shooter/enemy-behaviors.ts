import { spawnRing } from '../action/rings';
import { angleTo, fireAngle, fireRing } from './bullets';
import {
  DIVER_AIM_SECONDS,
  DIVER_CHARGE_SPEED,
  ELITE_HOLD_SECONDS,
  ELITE_SWAY,
  ENEMY_KINDS,
  GUNNER_HOLD_SECONDS,
  MINE_BULLET_RATIO,
  MINE_BURST,
  MINE_FUSE_SECONDS,
  MINE_FUSE_Y_RATIO,
  SHIELD_HOLD_SECONDS,
  SKY_WORLD_SIZE,
  SNIPER_AIM_SECONDS,
  SNIPER_BULLET_RATIO,
  SNIPER_LOCK_SECONDS,
  SNIPER_SHOTS,
} from './physics';
import type { Enemy, EnemyState, SkyShooterWorld } from './world';

// 적의 움직임과 행동 단계 (worklet): 길 따라 날기, 포대기 멈춤, 돌진기 돌진, 저격기 조준·사격,
// 방패기 버티기, 기뢰 떠내려오다 터지기

// 곡선 진입(swoop)과 한 바퀴(loop)의 회전 빠르기(라디안/초)
const SWOOP_TURN_RATE = 1.5;
const LOOP_TURN_RATE = 3.2;
// S자 흔들림의 빠르기와 폭(라디안)
const SNAKE_SPEED = 2.6;
const SNAKE_ANGLE = 0.8;
// 포대기·저격기가 떠날 때 속도 배율
const LEAVE_RATIO = 1.8;
// 저격기가 한 발 쏜 뒤 다음 조준까지 쉬는 시간
const SNIPER_REST_SECONDS = 0.5;
// 조준선 끝을 목표 너머로 이만큼 늘린다
const AIM_LINE_EXTEND = 1.6;
// 방패기 흔들림, 기뢰가 좌우로 흔들리는 폭·빠르기
const SHIELD_SWAY = { amplitude: 30, speed: 1.1 };
const MINE_SWAY = { amplitude: 40, speed: 1.4 };
const MINE_BLAST_COLOR = '#ffb347';

function setState(enemy: Enemy, state: EnemyState): void {
  'worklet';
  enemy.state = state;
  enemy.stateTime = 0;
}

// 지금 방향으로 나아간다
function advance(enemy: Enemy, speed: number, dt: number): void {
  'worklet';
  enemy.x += Math.sin(enemy.heading) * speed * dt;
  enemy.y += Math.cos(enemy.heading) * speed * dt;
}

// 남은 회전량만큼 돈다 (dir 쪽으로)
function turn(enemy: Enemy, rate: number, dt: number): void {
  'worklet';
  if (enemy.turnLeft <= 0) return;
  const amount = Math.min(enemy.turnLeft, rate * dt);
  enemy.heading -= enemy.dir * amount;
  enemy.turnLeft -= amount;
}

// 정찰기·지그재그기: 정해진 길을 따라 난다
function followPath(enemy: Enemy, speed: number, dt: number): void {
  'worklet';
  switch (enemy.path) {
    case 'snake':
      enemy.heading = enemy.dir * Math.sin(enemy.age * SNAKE_SPEED) * SNAKE_ANGLE;
      break;
    case 'swoop':
      turn(enemy, SWOOP_TURN_RATE, dt);
      break;
    case 'loop':
      if (enemy.y >= enemy.holdY) turn(enemy, LOOP_TURN_RATE, dt);
      break;
    case 'straight':
      break;
  }
  advance(enemy, speed, dt);
}

// 저격기: 조준선이 내 비행기를 따라오다 마지막에 고정되고, 고정된 곳으로 빠른 총알
function updateSniper(world: SkyShooterWorld, enemy: Enemy, speed: number, dt: number): void {
  'worklet';
  switch (enemy.state) {
    case 'move':
      advance(enemy, speed, dt);
      if (enemy.y >= enemy.holdY) setState(enemy, 'aim');
      return;
    case 'aim': {
      if (enemy.stateTime < SNIPER_AIM_SECONDS - SNIPER_LOCK_SECONDS) {
        // 목표 너머까지 늘린 조준선
        enemy.aimX = enemy.x + (world.player.x - enemy.x) * AIM_LINE_EXTEND;
        enemy.aimY = enemy.y + (world.player.y - enemy.y) * AIM_LINE_EXTEND;
      }
      if (enemy.stateTime >= SNIPER_AIM_SECONDS) {
        const muzzleY = enemy.y + ENEMY_KINDS.sniper.height / 2;
        const angle = angleTo(enemy.x, muzzleY, enemy.aimX, enemy.aimY);
        fireAngle(world.enemyBullets, enemy.x, muzzleY, angle, world.config.enemyBulletSpeed * SNIPER_BULLET_RATIO);
        enemy.shots += 1;
        setState(enemy, enemy.shots >= SNIPER_SHOTS ? 'leave' : 'hold');
      }
      return;
    }
    case 'hold':
      if (enemy.stateTime >= SNIPER_REST_SECONDS) setState(enemy, 'aim');
      return;
    default:
      // 위로 빠져나간다
      enemy.heading = Math.PI;
      advance(enemy, speed * LEAVE_RATIO, dt);
  }
}

// 돌진기: 내려와 멈칫(떨림)한 뒤 그 순간 내 비행기 쪽으로 총알 한 발과 함께 돌진
function updateDiver(world: SkyShooterWorld, enemy: Enemy, speed: number, dt: number): void {
  'worklet';
  switch (enemy.state) {
    case 'move':
      advance(enemy, speed, dt);
      if (enemy.y >= enemy.holdY) setState(enemy, 'aim');
      return;
    case 'aim':
      if (enemy.stateTime >= DIVER_AIM_SECONDS) {
        enemy.heading = angleTo(enemy.x, enemy.y, world.player.x, world.player.y);
        // 돌진하는 순간 같은 방향으로 한 발 (돌진과 총알을 함께 피해야 한다)
        fireAngle(world.enemyBullets, enemy.x, enemy.y, enemy.heading, world.config.enemyBulletSpeed);
        setState(enemy, 'charge');
      }
      return;
    default:
      advance(enemy, DIVER_CHARGE_SPEED * world.config.enemySpeed, dt);
  }
}

// 포대기: 멈출 높이까지 내려와 한동안 쏘다가 아래로 빠져나간다
function updateGunner(enemy: Enemy, speed: number, dt: number): void {
  'worklet';
  switch (enemy.state) {
    case 'move':
      enemy.y = Math.min(enemy.holdY, enemy.y + speed * dt);
      if (enemy.y >= enemy.holdY) setState(enemy, 'hold');
      return;
    case 'hold':
      if (enemy.stateTime >= GUNNER_HOLD_SECONDS) setState(enemy, 'leave');
      return;
    default:
      enemy.y += speed * LEAVE_RATIO * dt;
  }
}

// 중간 보스: 멈출 높이까지 내려와 좌우로 흔들리며 버티다가, 시간이 지나면 아래로 빠져나간다
function updateElite(enemy: Enemy, speed: number, dt: number): void {
  'worklet';
  switch (enemy.state) {
    case 'move':
      enemy.y = Math.min(enemy.holdY, enemy.y + speed * dt);
      if (enemy.y >= enemy.holdY) setState(enemy, 'hold');
      return;
    case 'hold': {
      // 처음 자리(aimX에 기억)를 기준으로 흔들린다
      enemy.x = enemy.aimX + Math.sin(enemy.stateTime * ELITE_SWAY.speed) * ELITE_SWAY.amplitude * enemy.dir;
      if (enemy.stateTime >= ELITE_HOLD_SECONDS) setState(enemy, 'leave');
      return;
    }
    default:
      enemy.y += speed * LEAVE_RATIO * dt;
  }
}

// 방패기: 내려와 멈춰서 천천히 좌우로 흔들리며 버티다가 아래로 빠져나간다
function updateShield(enemy: Enemy, speed: number, dt: number): void {
  'worklet';
  switch (enemy.state) {
    case 'move':
      enemy.y = Math.min(enemy.holdY, enemy.y + speed * dt);
      if (enemy.y >= enemy.holdY) setState(enemy, 'hold');
      return;
    case 'hold':
      enemy.x = enemy.aimX + Math.sin(enemy.stateTime * SHIELD_SWAY.speed) * SHIELD_SWAY.amplitude * enemy.dir;
      if (enemy.stateTime >= SHIELD_HOLD_SECONDS) setState(enemy, 'leave');
      return;
    default:
      enemy.y += speed * LEAVE_RATIO * dt;
  }
}

// 기뢰가 터진다: 사방으로 총알, 고리 효과. hp를 0으로 해서 빠지게 한다 (점수 없음)
function detonateMine(world: SkyShooterWorld, enemy: Enemy): void {
  'worklet';
  fireRing(
    world.enemyBullets,
    enemy.x,
    enemy.y,
    MINE_BURST,
    world.config.enemyBulletSpeed * MINE_BULLET_RATIO,
    enemy.age
  );
  spawnRing(world.rings, enemy.x, enemy.y, 50, MINE_BLAST_COLOR, 0.35, 3);
  enemy.hp = 0;
}

// 기뢰: 좌우로 흔들리며 천천히 내려오다, 시간이 다 되거나 화면 아래쪽에 닿으면 터진다
function updateMine(world: SkyShooterWorld, enemy: Enemy, speed: number, dt: number): void {
  'worklet';
  enemy.y += speed * dt;
  enemy.x = enemy.aimX + Math.sin(enemy.age * MINE_SWAY.speed) * MINE_SWAY.amplitude * enemy.dir;
  if (enemy.y < 0) return;
  if (enemy.age >= MINE_FUSE_SECONDS || enemy.y >= SKY_WORLD_SIZE.height * MINE_FUSE_Y_RATIO) {
    detonateMine(world, enemy);
  }
}

export function updateEnemyBehavior(world: SkyShooterWorld, enemy: Enemy, dt: number): void {
  'worklet';
  enemy.stateTime += dt;
  const speed = ENEMY_KINDS[enemy.kind].speed * world.config.enemySpeed;
  switch (enemy.kind) {
    case 'gunner':
      updateGunner(enemy, speed, dt);
      return;
    case 'diver':
      updateDiver(world, enemy, speed, dt);
      return;
    case 'sniper':
      updateSniper(world, enemy, speed, dt);
      return;
    case 'elite':
      updateElite(enemy, speed, dt);
      return;
    case 'shield':
      updateShield(enemy, speed, dt);
      return;
    case 'mine':
      updateMine(world, enemy, speed, dt);
      return;
    default:
      followPath(enemy, speed, dt);
  }
}
