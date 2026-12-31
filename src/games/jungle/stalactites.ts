import { spawnBurst } from '../action/particles';
import { hurtPlayer } from './damage';
import { landingTop } from './terrain';
import { playerBox, type JungleBoss, type JungleEvent, type JungleStalactite, type JungleWorld } from './world';

// 떨어지는 종유석 (worklet, 2027-01-01, 정글 월드 5스테이지 싸움터).
// 대장이 벽을 쿵 들이받으면 셋이 금 가며 흔들리다(흙가루로 자리를 알려 준다) 차례로 떨어진다. 닿으면 다친다

// 매달린 그림 윗변 높이, 그림 길이, 다치는 폭
export const STALACTITE_Y = 42;
export const STALACTITE_LENGTH = 41;
const HIT_WIDTH = 14;
const WARN_SECONDS = 0.7;
const STAGGER_SECONDS = 0.22;
const FALL_GRAVITY = 1100;
const COUNT = 3;
// 웃고 있는 대장 가까이는 비워 둔다 (밟으러 갈 수 있게)
const BOSS_CLEAR = 60;
export const RUBBLE_SECONDS = 0.6;

function dust(world: JungleWorld, x: number, y: number, count: number, speed: number): void {
  'worklet';
  spawnBurst(world.particles, { x, y, count, colors: ['#967b55', '#786041', '#b3986f'], speed, upward: speed > 100, size: 3, life: 0.45, gravity: true });
}

// 주인공 바로 위 하나와 나머지 중 둘을 고른다
export function shakeStalactites(world: JungleWorld, boss: JungleBoss): void {
  'worklet';
  const list = world.stalactites;
  const free: number[] = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].state === 'hang' && Math.abs(list[i].x - boss.x) > BOSS_CLEAR) free.push(i);
  }
  for (let n = 0; n < COUNT && free.length > 0; n++) {
    let at = 0;
    if (n === 0) {
      for (let k = 1; k < free.length; k++) {
        if (Math.abs(list[free[k]].x - world.player.x) < Math.abs(list[free[at]].x - world.player.x)) at = k;
      }
    } else {
      at = Math.floor(Math.random() * free.length);
    }
    const item = list[free[at]];
    item.state = 'crack';
    item.time = WARN_SECONDS + n * STAGGER_SECONDS;
    free.splice(at, 1);
  }
}

function restore(item: JungleStalactite): void {
  'worklet';
  item.state = 'hang';
  item.y = STALACTITE_Y;
  item.vy = 0;
  item.time = 0;
}

export function resetStalactites(world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.stalactites.length; i++) restore(world.stalactites[i]);
}

export function updateStalactites(world: JungleWorld, dt: number, events: JungleEvent[]): void {
  'worklet';
  for (let i = 0; i < world.stalactites.length; i++) {
    const item = world.stalactites[i];
    if (item.state === 'hang') continue;
    // 이기면 흔들리던 것도 멈춘다
    if (item.state === 'crack' && world.boss?.state === 'defeated') {
      restore(item);
      continue;
    }
    item.time -= dt;
    if (item.state === 'crack') {
      if (Math.random() < 0.25) dust(world, item.x + (Math.random() - 0.5) * 16, STALACTITE_Y + 14, 1, 20);
      if (item.time <= 0) item.state = 'fall';
      continue;
    }
    if (item.state === 'rubble') {
      if (item.time <= 0) restore(item);
      continue;
    }
    item.vy += FALL_GRAVITY * dt;
    const before = item.y + STALACTITE_LENGTH;
    item.y += item.vy * dt;
    const tip = item.y + STALACTITE_LENGTH;
    const body = playerBox(world);
    const touching = Math.abs(item.x - (body.x + body.width / 2)) < (HIT_WIDTH + body.width) / 2 && tip > body.y && item.y < body.y + body.height;
    const top = landingTop(world.level.ground, world.level.platforms, item.x - 4, item.x + 4, before, tip);
    if (touching) hurtPlayer(world, events);
    if (top === null && !touching) continue;
    item.state = 'rubble';
    item.time = RUBBLE_SECONDS;
    item.y = top ?? tip;
    item.vy = 0;
    dust(world, item.x, item.y - 4, 8, 150);
    world.shake = Math.max(world.shake, 0.12);
    events.push({ type: 'rockFall' });
    if (world.phase !== 'running') return;
  }
}
