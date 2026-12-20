import { boxesOverlap, type Box } from '../action/collision';
import { spawnBurst } from '../action/particles';
import { rollLog, throwArc, throwStone } from './boss-shots';
import {
  BOSS_DEFEAT_SECONDS,
  BOSS_ENTER_SPEED,
  BOSS_HOME_FROM_RIGHT,
  BOSS_POINTS,
  BOSS_INTERVAL_SCALE,
  BOSS_ROOM_WIDTH,
  BOSS_ENERGY_REFILL,
  BOSS_INTRO_SECONDS,
  BOSS_WARN_DISTANCE,
  BOSS_SPECS,
  type BossKind,
} from './boss-specs';
import { knockDown } from './damage';
import { clearCourse } from './finish';
import { groundTopAt } from './ground';
import { ENERGY_SECONDS, GROUND_Y, PLAYER_SIZE } from './physics';
import { getPlayerBox, playerScreenX } from './player';
import type { RunnerEvent, RunnerWorld } from './world';

// 보스 (worklet, 18-5e): 코스 끝(arenaStart)부터 화면 하나 폭이 보스 방. 화면이 방에 다 들어오면 화면이 멈추고
// 보스가 오른쪽에서 걸어 들어온다(에너지 막대 절반만큼 채움, 보스 방에서는 에너지가 닳지 않음). 도토리를 맞히면 체력 1씩,
// 다 깎으면 쓰러지고 잠시 뒤 스테이지를 깬다. 보스 방에서 쓰러지면 방 입구에서 다시(보스 체력도 처음대로).
// 던지는 것은 boss-shots.ts, 그리기는 draw-boss.ts

// intro: 걸어 들어온 뒤 한마디 하는 동안 (공격·충돌 없음)
export type BossState = 'waiting' | 'entering' | 'intro' | 'fighting' | 'defeated';

export type Boss = {
  kind: BossKind;
  // 왼쪽 끝(코스)과 위쪽 끝(화면), 서는 곳, 세로 속도(뛰기·쓰러짐), 체력, 상태
  x: number;
  y: number;
  homeX: number;
  vy: number;
  hp: number;
  state: BossState;
  // 다음 공격까지 남은 시간, 공격 횟수, 마지막으로 맞은 시각, 움직이는 방향(-1 왼쪽, 1 오른쪽), 쓰러진 뒤 지난 시간
  timer: number;
  attacks: number;
  hitTime: number;
  dir: number;
  defeatTime: number;
  // 보스 방 앞 경고를 이미 했는지
  warned: boolean;
};

// 아이템이 풀릴 때 튀는 반짝이
const ITEM_OFF_COLORS = ['#ffffff', '#ffe14d', '#7fd4ff'] as const;

export function createBoss(kind: BossKind, arenaStart: number): Boss {
  const spec = BOSS_SPECS[kind];
  const homeX = arenaStart + BOSS_ROOM_WIDTH - BOSS_HOME_FROM_RIGHT - spec.width;
  return {
    kind, x: arenaStart + BOSS_ROOM_WIDTH + 20, y: GROUND_Y - spec.height, homeX, vy: 0, hp: spec.hp, state: 'waiting',
    timer: 1.2, attacks: 0, hitTime: -10, dir: -1, defeatTime: 0, warned: false,
  };
}

export function bossBox(boss: Boss): Box {
  'worklet';
  const spec = BOSS_SPECS[boss.kind];
  return { x: boss.x + 6, y: boss.y + 6, width: spec.width - 12, height: spec.height - 6 };
}

// 땅 위에 세운다 (뛰는 중이 아니면)
function standOnGround(world: RunnerWorld, boss: Boss): number {
  'worklet';
  const spec = BOSS_SPECS[boss.kind];
  return (groundTopAt(world.ground, boss.x + spec.width / 2) ?? GROUND_Y) - spec.height;
}

// 손 위치 (던지는 곳)
function handX(boss: Boss): number {
  'worklet';
  return boss.x + 8;
}

// 두더지 대장: 천천히 앞뒤로 걸으며 흙덩이. 세 번째마다 세 개를 흩뿌린다
function moleAttack(world: RunnerWorld, boss: Boss): void {
  'worklet';
  const target = world.distance + PLAYER_SIZE.width / 2;
  const y = boss.y + 14;
  if (boss.attacks % 3 === 2) {
    throwArc(world, 'clod', handX(boss), y, target - 70, 0.85, 0);
    throwArc(world, 'clod', handX(boss), y, target, 1, 0);
    throwArc(world, 'clod', handX(boss), y, target + 50, 1.15, 0);
  } else {
    throwArc(world, 'clod', handX(boss), y, target, 1, 0);
  }
}

// 너구리 두목: 한 번 튀는 솔방울. 네 번째마다 폴짝 뛰며 두 개
function raccoonAttack(world: RunnerWorld, boss: Boss): void {
  'worklet';
  const target = world.distance + PLAYER_SIZE.width / 2;
  const y = boss.y + 16;
  if (boss.attacks % 4 === 3) {
    boss.vy = -520;
    throwArc(world, 'cone', handX(boss), y, target - 40, 0.9, 1);
    throwArc(world, 'cone', handX(boss), y, target + 40, 1.1, 1);
  } else {
    throwArc(world, 'cone', handX(boss), y, target, 1, 1);
  }
}

// 곰 임금: 꿀단지 → 굴러오는 통나무 → 곧게 날아오는 돌 → 꿀단지 세 개를 돌아가며
function bearAttack(world: RunnerWorld, boss: Boss): void {
  'worklet';
  const target = world.distance + PLAYER_SIZE.width / 2;
  const y = boss.y + 20;
  switch (boss.attacks % 4) {
    case 0:
      throwArc(world, 'honey', handX(boss), y, target, 1, 0);
      break;
    case 1:
      rollLog(world, boss.x);
      break;
    case 2:
      // 땅에서 가슴 높이 (뛰어넘어야 함)
      throwStone(world, boss.x, boss.y + BOSS_SPECS.bear.height - 22);
      break;
    default:
      throwArc(world, 'honey', handX(boss), y, target - 60, 0.85, 0);
      throwArc(world, 'honey', handX(boss), y, target, 1, 0);
      throwArc(world, 'honey', handX(boss), y, target + 50, 1.15, 0);
  }
}

function attack(world: RunnerWorld, boss: Boss): void {
  'worklet';
  if (boss.kind === 'mole') moleAttack(world, boss);
  else if (boss.kind === 'raccoon') raccoonAttack(world, boss);
  else bearAttack(world, boss);
  boss.attacks += 1;
}

// 싸우는 중: 앞뒤로 움직이기, 뛰기, 공격
function fight(world: RunnerWorld, boss: Boss, dt: number): void {
  'worklet';
  const spec = BOSS_SPECS[boss.kind];
  const angry = boss.hp <= spec.hp / 2;
  if (spec.patrol > 0) {
    const speed = spec.speed * (angry ? 1.5 : 1);
    boss.x += boss.dir * speed * dt;
    if (boss.x <= boss.homeX - spec.patrol) boss.dir = 1;
    if (boss.x >= boss.homeX) {
      boss.x = boss.homeX;
      boss.dir = -1;
    }
  }
  const ground = standOnGround(world, boss);
  if (boss.vy !== 0 || boss.y < ground) {
    boss.vy += 1500 * dt;
    boss.y += boss.vy * dt;
    if (boss.y >= ground) {
      boss.y = ground;
      boss.vy = 0;
      world.shake = Math.max(world.shake, 0.15);
    }
  } else {
    boss.y = ground;
  }
  boss.timer -= dt;
  if (boss.timer <= 0) {
    attack(world, boss);
    boss.timer = (angry ? spec.angryInterval : spec.interval) * BOSS_INTERVAL_SCALE;
  }
}

// 보스가 나오는 중(걸어 들어오기·한마디)이면 사람은 멈춘다
export function bossIntroPlaying(world: RunnerWorld): boolean {
  'worklet';
  return world.boss !== null && (world.boss.state === 'entering' || world.boss.state === 'intro');
}

// 보스 방에 들어왔는지 보고, 보스를 움직인다 (달리는 중)
export function updateBoss(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (boss === null) return;
  switch (boss.state) {
    case 'waiting':
      // 보스 방 가까이 오면 한 번 경고 (배경이 어두워지기 시작, draw-boss.ts)
      if (!boss.warned && world.scroll >= world.arenaStart - BOSS_WARN_DISTANCE) {
        boss.warned = true;
        events.push({ type: 'bossNear' });
      }
      // 화면이 보스 방에 다 들어오면 시작
      if (world.scroll >= world.arenaStart - 0.5) {
        world.arena = true;
        world.scroll = world.arenaStart;
        // 보스가 나타나면 에너지를 막대 절반만큼 채운다 (2026-12-20 사용자 결정: 10% 남았으면 60%, 넘치면 가득)
        world.energy = Math.min(ENERGY_SECONDS, world.energy + ENERGY_SECONDS * BOSS_ENERGY_REFILL);
        // 전기자전거·번개 운동화는 보스 방에 들어오면 풀린다 (2026-12-20 사용자 결정: 보스전은 맨몸으로)
        if (world.bike || world.shoes > 0) {
          world.bike = false;
          world.shoes = 0;
          spawnBurst(world.particles, {
            x: playerScreenX(world) + PLAYER_SIZE.width / 2, y: world.player.y - PLAYER_SIZE.height / 2, count: 14,
            colors: ITEM_OFF_COLORS, speed: 160, upward: true, size: 4, life: 0.45, gravity: false,
          });
          events.push({ type: 'shoesEnd' });
        }
        boss.state = 'entering';
        events.push({ type: 'bossAppear' });
      }
      return;
    case 'entering':
      boss.x = Math.max(boss.homeX, boss.x - BOSS_ENTER_SPEED * dt);
      boss.y = standOnGround(world, boss);
      if (boss.x <= boss.homeX) {
        // 다 들어오면 한마디 (말풍선은 화면 쪽, runner-game.tsx)
        boss.state = 'intro';
        boss.timer = BOSS_INTRO_SECONDS;
        events.push({ type: 'bossIntro', kind: boss.kind });
      }
      return;
    case 'intro':
      boss.timer -= dt;
      if (boss.timer <= 0) {
        boss.state = 'fighting';
        boss.timer = 0.6;
        events.push({ type: 'bossFight' });
      }
      return;
    case 'fighting':
      fight(world, boss, dt);
      return;
    case 'defeated':
      boss.defeatTime += dt;
      boss.vy += 1200 * dt;
      boss.y += boss.vy * dt;
      if (boss.defeatTime >= BOSS_DEFEAT_SECONDS && world.phase === 'running') {
        world.arena = false;
        clearCourse(world, events);
      }
      return;
  }
}

// 도토리가 보스에 맞았는지 (코스 좌표 원). 맞으면 체력 1, 다 깎이면 쓰러짐
export function hitBossAt(world: RunnerWorld, x: number, y: number, radius: number, events: RunnerEvent[]): boolean {
  'worklet';
  const boss = world.boss;
  if (boss === null || boss.state !== 'fighting') return false;
  const box = bossBox(boss);
  if (x + radius < box.x || x - radius > box.x + box.width || y + radius < box.y || y - radius > box.y + box.height) return false;
  boss.hp -= 1;
  boss.hitTime = world.time;
  if (boss.hp > 0) {
    events.push({ type: 'bossHit' });
    return true;
  }
  boss.state = 'defeated';
  boss.vy = -420;
  boss.defeatTime = 0;
  world.bossShots = [];
  world.score += BOSS_POINTS;
  world.shake = 0.4;
  const spec = BOSS_SPECS[boss.kind];
  spawnBurst(world.particles, {
    x: boss.x + spec.width / 2 - world.scroll, y: boss.y + spec.height / 2, count: 30, colors: ['#ffd23f', '#ffffff', '#e5484d'],
    speed: 320, upward: true, size: 6, life: 0.7, gravity: true,
  });
  events.push({ type: 'bossDefeated', score: world.score });
  return true;
}

// 보스 몸에 닿으면 쓰러짐 (번개 운동화·잠깐 무적이면 괜찮음)
export function checkBossTouch(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  const boss = world.boss;
  if (boss === null || boss.state !== 'fighting') return;
  if (world.shoes > 0 || world.invincible > 0) return;
  const body = getPlayerBox(world);
  const bodyCourse: Box = { x: world.distance + 3, y: body.y + 3, width: body.width - 6, height: body.height - 6 };
  if (!boxesOverlap(bodyCourse, bossBox(boss))) return;
  knockDown(world, events, 'hit', playerScreenX(world) + PLAYER_SIZE.width, world.player.y - PLAYER_SIZE.height / 2, ['#ffffff', '#e5484d', '#ffd23f']);
}
