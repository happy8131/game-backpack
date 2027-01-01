import { hitBoxWithCoconut } from './boxes';
import { carryRadius, isBarrel } from './carry-specs';
import { breakCoconut } from './coconut-break';
import { hurtPlayer } from './damage';
import { enemyBox } from './enemies';
import { guardHarmless } from './guard';
import {
  COCONUT_GRAVITY,
  COCONUT_MAX_KILLS,
  COCONUT_OFFSCREEN,
  FALL_LIMIT,
  GRAB_DISTANCE,
  JUNGLE_WORLD_SIZE,
  PLAYER_HEIGHT,
  THROW_HEIGHT_DROP,
  THROW_SPEED_Y,
} from './physics';
import { blockHorizontal, landingTop, roofAt } from './terrain';
import { breakableWallAt, breakWall } from './walls';
import { defeatEnemy } from './defeat';
import { BARREL_CARRY_X, BARREL_CARRY_Y, BARREL_LIFT, FRONT_CARRY_X, FRONT_CARRY_Y, HERO_SPECS } from './heroes';
import type { JungleCoconut, JungleEvent, JungleWorld } from './world';

// 코코넛·짝 상자 집기·들기·던지기 (worklet). 구르기 버튼 하나로: 가까이 있으면 집고, 들고 있으면 던진다

// 발 가까이 놓인 코코넛 번호 (없으면 -1)
export function nearbyCoconut(world: JungleWorld): number {
  'worklet';
  const player = world.player;
  if (!player.onGround || player.rollTime > 0 || world.ride >= 0) return -1;
  let best = -1;
  let bestDistance = GRAB_DISTANCE;
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state !== 'idle') continue;
    if (Math.abs(coconut.y + carryRadius(coconut.kind) - player.y) > 24) continue;
    const distance = Math.abs(coconut.x - player.x);
    if (distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  }
  return best;
}

export function grabCoconut(world: JungleWorld, index: number, events: JungleEvent[]): void {
  'worklet';
  world.coconuts[index].state = 'held';
  world.player.carrying = index;
  world.player.vx = 0;
  events.push({ type: 'grab', kind: world.coconuts[index].kind });
}

// 던지는 동작을 보여 주는 시간
const THROW_POSE_SECONDS = 0.22;

export function throwCoconut(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.carrying < 0) return;
  const coconut = world.coconuts[player.carrying];
  player.carrying = -1;
  coconut.state = 'thrown';
  coconut.kills = 0;
  coconut.spin = 0;
  const spec = HERO_SPECS[world.hero];
  // 곰은 가슴 높이에서, 날다람쥐는 몸 앞에 든 자리에서 낮게 던진다
  coconut.x = player.x + player.facing * 10;
  coconut.y = spec.carryOverhead ? player.y - PLAYER_HEIGHT + THROW_HEIGHT_DROP : player.y - (isBarrel(coconut.kind) ? BARREL_CARRY_Y : FRONT_CARRY_Y);
  coconut.vx = player.facing * spec.throwSpeedX;
  coconut.vy = THROW_SPEED_Y;
  player.throwTime = THROW_POSE_SECONDS;
  events.push({ type: 'throw' });
}

function stepThrown(world: JungleWorld, coconut: JungleCoconut, dt: number, events: JungleEvent[]): void {
  'worklet';
  const r = carryRadius(coconut.kind);
  coconut.vy += COCONUT_GRAVITY * dt;
  const nextX = coconut.x + coconut.vx * dt;
  // 벽(높은 땅 옆면)에 부딪히면 깨진다
  if (blockHorizontal(world.level.ground, nextX - r, nextX + r, coconut.y + r, coconut.vx) !== null) {
    // 깨지는 벽이면 벽도 부서진다
    const wall = breakableWallAt(world, nextX - r - 1, nextX + r + 1, coconut.y - r, coconut.y + r);
    if (wall) breakWall(world, wall, events, coconut.kind);
    breakCoconut(world, coconut, events);
    return;
  }
  // 낮은 천장 바위에 부딪혀도 깨진다
  if (roofAt(world.level.roofs, nextX - r, nextX + r, coconut.y - r)) {
    breakCoconut(world, coconut, events);
    return;
  }
  coconut.x = nextX;
  // 상자에 부딪히면 상자를 깨고 코코넛도 깨진다
  if (hitBoxWithCoconut(world, coconut, events)) {
    breakCoconut(world, coconut, events);
    return;
  }
  coconut.spin += (coconut.vx * dt) / r;
  const prevBottom = coconut.y + r;
  coconut.y += coconut.vy * dt;
  if (coconut.vy >= 0) {
    const top = landingTop(world.level.ground, world.level.platforms, coconut.x - r * 0.5, coconut.x + r * 0.5, prevBottom, coconut.y + r);
    if (top !== null) {
      coconut.y = top - r;
      // 나무통과 짝 상자는 땅에 떨어지면 바로 깨지고, 쇠통만 굴러간다 (2027-01-01 사용자 결정)
      if (coconut.kind !== 'iron') {
        breakCoconut(world, coconut, events);
        return;
      }
      // 한 번 통 튀고 나서 굴러간다
      coconut.vy = coconut.vy > 160 ? -coconut.vy * 0.3 : 0;
    }
  }
  if (coconut.y > FALL_LIMIT) {
    coconut.state = 'broken';
    return;
  }
  if (coconut.x < world.cameraX - COCONUT_OFFSCREEN || coconut.x > world.cameraX + JUNGLE_WORLD_SIZE.width + COCONUT_OFFSCREEN) {
    // 짝 상자가 화면 밖으로 나가도 짝은 나온다
    if (coconut.kind === 'partner') {
      breakCoconut(world, coconut, events);
      return;
    }
    coconut.state = 'broken';
    return;
  }
  // 날아가거나 굴러가며 적을 쓰러뜨린다 (말벌·투구 딱정벌레도). 쇠통은 정해진 수만큼 잡으면 깨진다
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.alive) continue;
    const box = enemyBox(enemy);
    if (coconut.x + r < box.x || coconut.x - r > box.x + box.width) continue;
    if (coconut.y + r < box.y || coconut.y - r > box.y + box.height) continue;
    // 파수꾼: 자면 넘어 지나가고, 깨어 있으면 통·상자만 깨진다
    if (enemy.kind === 'guard') {
      if (guardHarmless(world, enemy)) continue;
      breakCoconut(world, coconut, events);
      return;
    }
    defeatEnemy(world, enemy, coconut.vx > 0 ? 1 : -1, events);
    coconut.kills += 1;
    // 나무통과 짝 상자는 적 하나에 맞으면 깨진다
    if (coconut.kind !== 'iron' || coconut.kills >= COCONUT_MAX_KILLS) {
      breakCoconut(world, coconut, events);
      return;
    }
  }
}

// 든 코코넛에 적이 닿으면 (위아래로 오가는 말벌, 위에서 떨어지는 개구리 등) 그 적을 잡고 코코넛은 깨진다
// (2026-12-25 사용자 요청). 몸보다 먼저 판정해서 코코넛이 막아 준다. 날다람쥐는 몸 앞에 들어 앞에서 오는 적을 막는다 (19-3b)
export function hitWithHeldCoconut(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.carrying < 0) return;
  const coconut = world.coconuts[player.carrying];
  const r = carryRadius(coconut.kind);
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy.alive) continue;
    const box = enemyBox(enemy);
    if (coconut.x + r < box.x || coconut.x - r > box.x + box.width) continue;
    if (coconut.y + r < box.y || coconut.y - r > box.y + box.height) continue;
    // 깨어 있는 파수꾼은 통·상자로 막지 못한다: 깨지면서 주인공도 맞는다
    if (enemy.kind === 'guard') {
      if (world.invincible > 0 || guardHarmless(world, enemy)) continue;
      hurtPlayer(world, events);
      if (coconut.state !== 'held') return;
      player.carrying = -1;
      // 혼자 쓰러졌으면 상자 속 짝은 나오지 않는다 (다시 시작할 때 상자가 돌아온다)
      if (coconut.kind === 'partner') coconut.state = 'broken';
      else breakCoconut(world, coconut, events);
      return;
    }
    defeatEnemy(world, enemy, player.facing, events);
    player.carrying = -1;
    breakCoconut(world, coconut, events);
    return;
  }
}

// 든 물건을 주인공 자리로 (결승을 지나 걸어 들어갈 때도 부른다)
export function followHeldCoconut(world: JungleWorld): void {
  'worklet';
  const player = world.player;
  if (player.carrying < 0) return;
  const coconut = world.coconuts[player.carrying];
  if (HERO_SPECS[world.hero].carryOverhead) {
    // 곰: 머리 위로 든다
    coconut.x = player.x;
    coconut.y = player.y - PLAYER_HEIGHT - (isBarrel(coconut.kind) ? BARREL_LIFT : carryRadius(coconut.kind) - 2);
  } else {
    // 날다람쥐: 몸 앞에 든다 (통은 가슴에 안는다)
    coconut.x = player.x + player.facing * (isBarrel(coconut.kind) ? BARREL_CARRY_X : FRONT_CARRY_X);
    coconut.y = player.y - (isBarrel(coconut.kind) ? BARREL_CARRY_Y : FRONT_CARRY_Y);
  }
}

// 날다람쥐는 통·상자를 앞으로 안고 있어 그대로 벽에 대면 깨지며 벽이 뚫린다. 곰은 머리 위로 들어 던져야 한다 (2027-01-01 사용자 결정)
function smashWallWithHeld(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  if (player.carrying < 0 || player.mode !== 'normal' || HERO_SPECS[world.hero].carryOverhead) return;
  const coconut = world.coconuts[player.carrying];
  const r = carryRadius(coconut.kind);
  const front = coconut.x + player.facing * r;
  const wall = breakableWallAt(world, Math.min(coconut.x, front) - 1, Math.max(coconut.x, front) + 1, coconut.y - r, coconut.y + r);
  // 절벽 벽은 왼쪽 면만 깨진다
  if (!wall || (wall.cliff && player.facing < 0)) return;
  player.carrying = -1;
  player.vx = 0;
  breakWall(world, wall, events, coconut.kind);
  breakCoconut(world, coconut, events);
}

export function updateCoconuts(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  followHeldCoconut(world);
  smashWallWithHeld(world, events);
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state === 'thrown') stepThrown(world, coconut, dt, events);
  }
}
