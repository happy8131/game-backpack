import type { Box } from '../action/collision';
import {
  BAT_REST_SECONDS,
  BAT_SWOOP_SECONDS,
  BAT_SWOOP_SPEED,
  BAT_TRIGGER_RANGE,
  BAT_WAKE_SECONDS,
  ENEMY_SPECS,
  FROG_HOP_INTERVAL,
  FROG_HOP_SPEED,
  LIZARD_CROUCH_SECONDS,
  LIZARD_GRAVITY,
  LIZARD_SPEED_X,
  LIZARD_SPEED_Y,
  PANGOLIN_CURL_SECONDS,
  PANGOLIN_REST_SECONDS,
  PANGOLIN_ROLL_SPEED,
  PANGOLIN_TRIGGER_RANGE,
  SNAKE_COIL_SECONDS,
  SNAKE_GRAVITY,
  SNAKE_LEAP_SPEED_X,
  SNAKE_LEAP_SPEED_Y,
  SNAKE_REST_SECONDS,
  SNAKE_TRIGGER_RANGE,
  TURTLE_BITE_RANGE,
  TURTLE_BITE_REACH,
  TURTLE_BITE_SECONDS,
  TURTLE_REST_SECONDS,
  WASP_SWAY,
  WASP_SWAY_SPEED,
} from './enemy-specs';
import { stepGuardSleep } from './guard';
import { GRAVITY } from './physics';
import { groundTopAt } from './terrain';
import type { JungleEnemy, JungleEvent, JungleWorld } from './world';

// 적 움직임 (worklet): 두더지·딱정벌레는 정해진 범위를 오가고, 개구리는 제자리에서 통통, 말벌은 흔들리며 난다

// 적 몸 상자 (땅 적은 발 기준, 말벌은 가운데 기준)
export function enemyBox(enemy: JungleEnemy): Box {
  'worklet';
  const spec = ENEMY_SPECS[enemy.kind];
  if (spec.flying) return { x: enemy.x - spec.width / 2, y: enemy.y - spec.height / 2, width: spec.width, height: spec.height };
  // 무는 거북은 목을 내민 만큼 앞으로 길어진다
  if (enemy.kind === 'turtle' && enemy.action > 0) {
    const face = enemy.vx >= 0 ? 1 : -1;
    const left = face > 0 ? enemy.x - spec.width / 2 : enemy.x - spec.width / 2 - TURTLE_BITE_REACH;
    return { x: left, y: enemy.y - spec.height, width: spec.width + TURTLE_BITE_REACH, height: spec.height };
  }
  return { x: enemy.x - spec.width / 2, y: enemy.y - spec.height, width: spec.width, height: spec.height };
}

function stepWalker(enemy: JungleEnemy, dt: number): void {
  'worklet';
  enemy.x += enemy.vx * dt;
  if (enemy.x < enemy.minX) {
    enemy.x = enemy.minX;
    enemy.vx = Math.abs(enemy.vx);
  } else if (enemy.x > enemy.maxX) {
    enemy.x = enemy.maxX;
    enemy.vx = -Math.abs(enemy.vx);
  }
}

// 공격 소리가 나는 거리: 멀리 있는 적까지 울리면 시끄럽다
const HEAR_RANGE = 150;

function isNear(world: JungleWorld, enemy: JungleEnemy): boolean {
  'worklet';
  return Math.abs(world.player.x - enemy.x) < HEAR_RANGE;
}

function stepFrog(world: JungleWorld, enemy: JungleEnemy, dt: number, events?: JungleEvent[]): void {
  'worklet';
  enemy.timer += dt;
  if (enemy.y >= enemy.baseY && enemy.timer >= FROG_HOP_INTERVAL) {
    enemy.timer = 0;
    enemy.vy = -FROG_HOP_SPEED;
    if (events && isNear(world, enemy)) events.push({ type: 'frogHop' });
  }
  enemy.vy += GRAVITY * dt;
  enemy.y += enemy.vy * dt;
  if (enemy.y >= enemy.baseY) {
    enemy.y = enemy.baseY;
    enemy.vy = 0;
  }
}

function stepWasp(world: JungleWorld, enemy: JungleEnemy, dt: number, events?: JungleEvent[]): void {
  'worklet';
  // 한 번 갔다 올 때마다 윙
  const before = Math.floor((enemy.timer * WASP_SWAY_SPEED) / 2);
  enemy.timer += dt;
  if (events && Math.floor((enemy.timer * WASP_SWAY_SPEED) / 2) !== before && isNear(world, enemy)) events.push({ type: 'waspBuzz' });
  const offset = Math.sin(enemy.timer * WASP_SWAY_SPEED * Math.PI) * WASP_SWAY;
  if (enemy.axis === 'vertical') enemy.y = enemy.baseY + offset;
  else enemy.x = enemy.baseX + offset;
}

// 앵무새: 정해진 범위를 날아 오가며 살짝 오르내린다
function stepParrot(enemy: JungleEnemy, dt: number): void {
  'worklet';
  stepWalker(enemy, dt);
  enemy.y = enemy.baseY + Math.sin(enemy.timer * 3 + enemy.baseX) * 6;
}

// 제자리로 돌아오는 박쥐(roost)가 덮치기를 시작할 때: 주인공 쪽으로 갈 거리(vx)와 내려갈 깊이(reach)를 정한다.
// 깊이는 지나는 길의 땅보다 낮아지지 않게
function aimRoost(world: JungleWorld, enemy: JungleEnemy): void {
  'worklet';
  const player = world.player;
  const target = Math.max(enemy.minX, Math.min(enemy.maxX, player.x));
  enemy.vx = target - enemy.baseX || 1;
  let lowest = player.y - 14;
  for (let i = 0; i <= 8; i++) {
    const top = groundTopAt(world.level.ground, enemy.baseX + (enemy.vx * i) / 8);
    if (top !== null) lowest = Math.min(lowest, top - 22);
  }
  enemy.reach = Math.max(20, lowest - enemy.baseY);
}

// 박쥐 (19-3c2): 천장에 매달려 있다가 주인공이 가까이 오면 잠깐 퍼덕인 뒤 활 모양으로 덮쳐 내려와(가장 낮을 때 머리 높이) 반대쪽 천장에 다시 매달린다
function stepBat(world: JungleWorld, enemy: JungleEnemy, dt: number, events?: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (enemy.action <= 0) {
    enemy.timer += dt;
    const dx = player.x - enemy.x;
    if (enemy.timer >= BAT_REST_SECONDS && Math.abs(dx) < BAT_TRIGGER_RANGE && player.y > enemy.baseY) {
      enemy.action = BAT_SWOOP_SECONDS + BAT_WAKE_SECONDS;
      if (events) events.push({ type: 'batSwoop' });
    }
    return;
  }
  if (enemy.action > BAT_SWOOP_SECONDS) {
    // 매달린 채 퍼덕이다가, 덮치기 시작할 때 주인공 자리를 겨냥한다
    enemy.action -= dt;
    if (enemy.action <= BAT_SWOOP_SECONDS) {
      enemy.action = BAT_SWOOP_SECONDS;
      if (enemy.roost) {
        aimRoost(world, enemy);
        return;
      }
      // 수레 판은 수레가 갈 자리를 미리 겨냥한다 (뛰어넘는 맛)
      const lead = world.level.cart ? player.vx * (BAT_SWOOP_SECONDS / 2) : 0;
      const dx = player.x + lead - enemy.x;
      // 가장 낮게 내려올 때(덮치기 절반) 주인공이 있던 자리를 지나도록 빠르기를 맞춘다
      const speed = Math.min(BAT_SWOOP_SPEED, Math.max(60, (Math.abs(dx) * 2) / BAT_SWOOP_SECONDS));
      enemy.vx = (dx >= 0 ? 1 : -1) * speed;
    }
    return;
  }
  enemy.action = Math.max(0, enemy.action - dt);
  const progress = 1 - enemy.action / BAT_SWOOP_SECONDS;
  if (enemy.roost) {
    // 활처럼 내려갔다가 같은 종유석으로 돌아온다
    const swing = Math.sin(Math.PI * progress);
    enemy.x = enemy.baseX + enemy.vx * swing * swing;
    enemy.y = enemy.baseY + enemy.reach * swing;
    if (enemy.action <= 0) enemy.timer = 0;
    return;
  }
  enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX, enemy.x + enemy.vx * dt));
  const floor = groundTopAt(world.level.ground, enemy.x) ?? 215;
  enemy.y = enemy.baseY + (floor - 22 - enemy.baseY) * Math.sin(Math.PI * progress);
  if (enemy.action <= 0) {
    enemy.y = enemy.baseY;
    enemy.timer = 0;
  }
}

// 천산갑 (19-3c2): 보통은 걷다가, 앞쪽 가까이에 주인공이 오면 몸을 말고 굴러 돌진한다 (범위 끝에서 튕겨 돌아옴)
function stepPangolin(world: JungleWorld, enemy: JungleEnemy, dt: number): void {
  'worklet';
  const player = world.player;
  if (enemy.action > 0) {
    enemy.action = Math.max(0, enemy.action - dt);
    stepWalker(enemy, dt);
    if (enemy.action <= 0) {
      enemy.vx = Math.sign(enemy.vx || 1) * ENEMY_SPECS.pangolin.speed;
      enemy.timer = 0;
    }
    return;
  }
  stepWalker(enemy, dt);
  enemy.timer += dt;
  const dx = player.x - enemy.x;
  const ahead = Math.sign(dx) === Math.sign(enemy.vx) || enemy.vx === 0;
  if (enemy.timer >= PANGOLIN_REST_SECONDS && ahead && Math.abs(dx) < PANGOLIN_TRIGGER_RANGE && Math.abs(player.y - enemy.y) < 50) {
    enemy.action = PANGOLIN_CURL_SECONDS;
    enemy.vx = (dx >= 0 ? 1 : -1) * PANGOLIN_ROLL_SPEED;
  }
}

// 거북 (19-3c3): 천천히 걷다가 앞쪽 가까이에 오면 멈춰서 목을 내밀어 콱 문다
function stepTurtle(world: JungleWorld, enemy: JungleEnemy, dt: number, events?: JungleEvent[]): void {
  'worklet';
  if (enemy.action > 0) {
    enemy.action = Math.max(0, enemy.action - dt);
    return;
  }
  stepWalker(enemy, dt);
  enemy.timer += dt;
  const player = world.player;
  const dx = player.x - enemy.x;
  const ahead = Math.sign(dx) === Math.sign(enemy.vx);
  if (enemy.timer >= TURTLE_REST_SECONDS && ahead && Math.abs(dx) < TURTLE_BITE_RANGE && Math.abs(player.y - enemy.y) < 30) {
    enemy.action = TURTLE_BITE_SECONDS;
    enemy.timer = 0;
    if (events) events.push({ type: 'turtleBite' });
  }
}

// 뱀 (2027-01-01): 기어 다니다가 앞쪽 가까이 오면 움츠렸다가 낮게 뛰어든다. 범위 밖으로는 안 나간다
function stepSnake(world: JungleWorld, enemy: JungleEnemy, dt: number, events?: JungleEvent[]): void {
  'worklet';
  const floorAt = groundTopAt(world.level.ground, enemy.x) ?? enemy.baseY;
  if (enemy.vy !== 0) {
    // 뛰어드는 중
    enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX, enemy.x + enemy.vx * dt));
    enemy.vy += SNAKE_GRAVITY * dt;
    enemy.y += enemy.vy * dt;
    const floor = groundTopAt(world.level.ground, enemy.x) ?? enemy.baseY;
    if (enemy.vy > 0 && enemy.y >= floor) {
      enemy.y = floor;
      enemy.vy = 0;
      enemy.vx = Math.sign(enemy.vx || 1) * ENEMY_SPECS.snake.speed;
      enemy.timer = 0;
    }
    return;
  }
  enemy.y = floorAt;
  if (enemy.action > 0) {
    enemy.action = Math.max(0, enemy.action - dt);
    if (enemy.action <= 0) {
      enemy.vx = Math.sign(enemy.vx || 1) * SNAKE_LEAP_SPEED_X;
      enemy.vy = -SNAKE_LEAP_SPEED_Y;
    }
    return;
  }
  stepWalker(enemy, dt);
  enemy.timer += dt;
  const player = world.player;
  const dx = player.x - enemy.x;
  const ahead = Math.sign(dx) === Math.sign(enemy.vx);
  if (enemy.timer >= SNAKE_REST_SECONDS && ahead && Math.abs(dx) < SNAKE_TRIGGER_RANGE && Math.abs(player.y - enemy.y) < 50) {
    enemy.action = SNAKE_COIL_SECONDS;
    if (events) events.push({ type: 'snakeHiss' });
  }
}

// 도마뱀 (2027-01-01): 웅크렸다가 폴짝. 계단을 오르내리며 내려선 자리의 땅에 맞춰 선다
function stepLizard(world: JungleWorld, enemy: JungleEnemy, dt: number, events?: JungleEvent[]): void {
  'worklet';
  const ground = world.level.ground;
  if (enemy.vy === 0) {
    enemy.timer += dt;
    if (enemy.timer < LIZARD_CROUCH_SECONDS) return;
    if (enemy.x < enemy.minX + 30) enemy.vx = LIZARD_SPEED_X;
    else if (enemy.x > enemy.maxX - 30) enemy.vx = -LIZARD_SPEED_X;
    else enemy.vx = (enemy.vx > 0 ? 1 : -1) * LIZARD_SPEED_X;
    enemy.vy = -LIZARD_SPEED_Y;
    if (events && isNear(world, enemy)) events.push({ type: 'lizardHop' });
    return;
  }
  enemy.vy += LIZARD_GRAVITY * dt;
  enemy.y += enemy.vy * dt;
  const nextX = Math.max(enemy.minX, Math.min(enemy.maxX, enemy.x + enemy.vx * dt));
  const ahead = groundTopAt(ground, nextX);
  // 구덩이나 아직 넘지 못한 높은 턱 쪽으로는 나아가지 않는다
  if (ahead !== null && enemy.y <= ahead + 0.5) enemy.x = nextX;
  const floor = groundTopAt(ground, enemy.x) ?? enemy.baseY;
  if (enemy.vy > 0 && enemy.y >= floor) {
    enemy.y = floor;
    enemy.vy = 0;
    enemy.timer = 0;
  }
}

// 바위섬의 파수꾼이 고개를 돌리는 간격
const ISLE_LOOK_SECONDS = 1.3;

// 파수꾼·도롱뇽: 걸은 거리를 timer에 쌓는다 (어느 쪽으로 가든 발이 앞으로 걷게)
function stepMarcher(world: JungleWorld, enemy: JungleEnemy, dt: number): void {
  'worklet';
  // 바위섬에 선 파수꾼은 섬을 따라 움직이며 제자리에서 좌우를 살핀다
  if (enemy.float >= 0) {
    enemy.x = world.floats[enemy.float].x;
    enemy.y = world.floats[enemy.float].top;
    if (!stepGuardSleep(world, enemy, dt)) return;
    enemy.baseY += dt;
    if (enemy.baseY > ISLE_LOOK_SECONDS) {
      enemy.baseY = 0;
      enemy.vx = -enemy.vx;
    }
    return;
  }
  if (enemy.kind === 'guard' && !stepGuardSleep(world, enemy, dt)) return;
  stepWalker(enemy, dt);
  enemy.timer += Math.abs(enemy.vx) * dt;
}

// 들이받힌 적은 붕 떠서 날아간다
const RAMMED_GRAVITY = 730;

export function updateEnemies(world: JungleWorld, dt: number, events?: JungleEvent[]): void {
  'worklet';
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.alive) {
      // 쓰러진 적은 튕겨 날아가며 떨어진다
      enemy.defeatTime += dt;
      enemy.vy += (enemy.rammed ? RAMMED_GRAVITY : GRAVITY) * dt;
      enemy.x += enemy.vx * dt;
      enemy.y += enemy.vy * dt;
      continue;
    }
    const feet = enemy.y;
    if (enemy.kind === 'frog') stepFrog(world, enemy, dt, events);
    else if (enemy.kind === 'wasp') stepWasp(world, enemy, dt, events);
    else if (enemy.kind === 'parrot') {
      enemy.timer += dt;
      stepParrot(enemy, dt);
    } else if (enemy.kind === 'bat') stepBat(world, enemy, dt, events);
    else if (enemy.kind === 'turtle') stepTurtle(world, enemy, dt, events);
    else if (enemy.kind === 'snake') stepSnake(world, enemy, dt, events);
    else if (enemy.kind === 'lizard') stepLizard(world, enemy, dt, events);
    else if (enemy.kind === 'guard' || enemy.kind === 'newt') stepMarcher(world, enemy, dt);
    else if (enemy.kind === 'pangolin') {
      const before = enemy.action;
      stepPangolin(world, enemy, dt);
      if (before <= 0 && enemy.action > 0 && events) events.push({ type: 'pangolinCurl' });
    }
    else stepWalker(enemy, dt);
    // 비탈 코스: 걷는 적은 땅 높이를 따라간다
    if (world.level.sloped && enemy.grounded && enemy.float < 0 && enemy.kind !== 'frog' && enemy.kind !== 'bat' && enemy.kind !== 'snake' && enemy.kind !== 'lizard') {
      enemy.y = groundTopAt(world.level.ground, enemy.x) ?? feet;
    }
  }
}
