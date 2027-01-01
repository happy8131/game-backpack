import { spawnBurst } from '../action/particles';
import { LOG_FLOAT, SPOUT_BOOST, SPOUT_CYCLE, WATER_DROWN_DEPTH, WATER_SURFACE } from './physics';
import { groundTopAt } from './terrain';
import type { JungleEvent, JungleFloat, JungleWorld } from './world';

// 물 위 발판 (worklet, 19-3c3): 떠내려가는 통나무와 솟구치는 물기둥.
// 위에 내려앉으면 같이 움직이고(뛰면 내림), 물기둥은 다 솟을 때 위에 선 주인공을 높이 띄운다.
// 물기둥이 물속으로 내려가거나 통나무가 강둑 밑으로 들어가면 발판이 없어진다

const LAND_TOLERANCE = 8;
// 물기둥 한 바퀴 안의 때 (초): 물속 → 솟음 → 머묾 → 내려감 → 물속
const SPOUT_RISE_AT = 1.0;
const SPOUT_TOP_AT = 1.35;
const SPOUT_FALL_AT = 2.6;
const SPOUT_GONE_AT = 2.95;
const SPOUT_HIDDEN = WATER_SURFACE + 10;

// 물기둥 윗면 높이 (한 바퀴 안의 때 t)
function spoutTop(spout: JungleFloat, t: number): number {
  'worklet';
  if (t < SPOUT_RISE_AT || t >= SPOUT_GONE_AT) return SPOUT_HIDDEN;
  if (t < SPOUT_TOP_AT) {
    const u = (t - SPOUT_RISE_AT) / (SPOUT_TOP_AT - SPOUT_RISE_AT);
    return SPOUT_HIDDEN + (spout.peak - SPOUT_HIDDEN) * Math.sin((u * Math.PI) / 2);
  }
  if (t < SPOUT_FALL_AT) return spout.peak + Math.sin(t * 9) * 1.5;
  const u = (t - SPOUT_FALL_AT) / (SPOUT_GONE_AT - SPOUT_FALL_AT);
  return spout.peak + (SPOUT_HIDDEN - spout.peak) * u;
}

// 한 바퀴 안의 때 (0 ~ SPOUT_CYCLE)
function spoutTimeAt(time: number, spout: JungleFloat): number {
  'worklet';
  const t = (time + spout.phase) % SPOUT_CYCLE;
  return t < 0 ? t + SPOUT_CYCLE : t;
}

export function spoutTime(world: JungleWorld, spout: JungleFloat): number {
  'worklet';
  return spoutTimeAt(world.time, spout);
}

function moveFloat(world: JungleWorld, item: JungleFloat, dt: number): void {
  'worklet';
  if (item.kind === 'log') {
    item.x += item.speed * dt;
    const passed = item.speed >= 0 ? item.x > item.to : item.x < item.to;
    if (passed) item.x = item.from;
    // 윗면은 강둑과 같은 높이 (출렁이면 강둑 옆면에 걸린다)
    item.top = WATER_SURFACE - LOG_FLOAT;
    item.solid = true;
    return;
  }
  // 바위섬: 가운데에서 부드럽게 오간다
  if (item.kind === 'isle') {
    const swing = Math.sin(world.time * item.speed + item.phase);
    item.x = item.from + item.to * swing;
    item.top = item.peak + (item.rise ?? 0) * swing;
    return;
  }
  item.top = spoutTop(item, spoutTime(world, item));
  item.solid = item.top < WATER_SURFACE - 4;
}

function splash(world: JungleWorld, x: number): void {
  'worklet';
  spawnBurst(world.particles, { x, y: WATER_SURFACE, count: 10, colors: ['#bfe9ff', '#ffffff', '#7cc7ef'], speed: 180, upward: true, size: 3.5, life: 0.5, gravity: true });
}

// 쓰러져 있는 동안 등: 발판만 움직인다 (타기는 없음)
export function moveFloats(world: JungleWorld, dt: number): void {
  'worklet';
  for (let i = 0; i < world.floats.length; i++) moveFloat(world, world.floats[i], dt);
}

export function updateFloats(world: JungleWorld, dt: number, prevBottom: number, events: JungleEvent[]): void {
  'worklet';
  const player = world.player;
  for (let i = 0; i < world.floats.length; i++) {
    const item = world.floats[i];
    const beforeX = item.x;
    const beforeTop = item.top;
    // 이번 프레임 전에는 아직 솟는 중이었는지 (world.time은 이미 dt만큼 늘었다)
    const wasRising = item.kind === 'spout' && spoutTimeAt(world.time - dt, item) < SPOUT_TOP_AT;
    moveFloat(world, item, dt);
    const dx = item.x - beforeX;
    const jumpedBack = Math.abs(dx) > 100;
    const half = item.width / 2;
    if (world.floatRide === i) {
      // 뛰면 내린다. 발판이 없어지거나(물속·강둑 밑으로) 벗어나면 떨어진다
      if (player.vy < 0 || !item.solid || jumpedBack || player.mode !== 'normal') {
        world.floatRide = -1;
        continue;
      }
      player.x += dx;
      // 통나무가 강둑 밑으로 들어가 주인공 발밑이 땅이면 땅에 내려선다
      if (Math.abs(player.x - item.x) > half + 6 || (item.kind === 'log' && groundTopAt(world.level.ground, player.x) !== null)) {
        world.floatRide = -1;
        continue;
      }
      player.y = item.top;
      player.vy = 0;
      player.onGround = true;
      player.airTime = 0;
      player.rising = false;
      // 물기둥이 다 솟는 순간: 높이 띄운다
      if (wasRising && item.kind === 'spout' && spoutTime(world, item) >= SPOUT_TOP_AT) {
        world.floatRide = -1;
        player.vy = -SPOUT_BOOST;
        player.onGround = false;
        player.airTime = 1;
        splash(world, item.x);
        events.push({ type: 'spoutLaunch' });
      }
      continue;
    }
    if (!item.solid || player.mode !== 'normal' || world.boulderRide >= 0) continue;
    if (Math.abs(player.x - item.x) > half + 4) continue;
    // 통나무는 물 위에 나와 있는 곳만 밟힌다
    if (item.kind === 'log' && groundTopAt(world.level.ground, player.x) !== null) continue;
    // 위에서 내려앉기 (발판이 올라오며 발에 닿아도)
    const top = Math.min(item.top, beforeTop);
    if (player.vy >= 0 && prevBottom <= top + LAND_TOLERANCE && player.y >= item.top - 1) {
      world.floatRide = i;
      player.y = item.top;
      player.vy = 0;
      player.onGround = true;
      player.airTime = 0;
      player.rising = false;
    }
  }
}

// 물에 빠졌는지 (폭포 월드): 몸이 잠기면 물보라를 일으키고 true
export function sankInWater(world: JungleWorld): boolean {
  'worklet';
  if (world.level.theme !== 'waterfall') return false;
  const player = world.player;
  if (player.y < WATER_SURFACE + WATER_DROWN_DEPTH || player.mode !== 'normal') return false;
  splash(world, player.x);
  return true;
}
