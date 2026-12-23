import { spawnBurst } from '../action/particles';
import { PLAYER_SIZE, SHOES_AFTER_INVINCIBLE, SHOES_GROW_SECONDS, SHOES_SCALE, SHOES_SECONDS } from './physics';
import type { RunnerEvent, RunnerWorld } from './world';

// 번개 운동화 (worklet, 2026-12-20 18-5b): 신으면 SHOES_SECONDS초 동안 무적.
// 앞으로만 빠르게 밀고 나가며 닿는 장애물을 부순다(obstacles.ts). 구덩이·물·에너지 바닥은 그대로 위험.
// 걷기는 player.ts의 walkPlayer, 쓰러지면 damage.ts에서 벗겨진다

const SPARK_COLORS = ['#ffe14d', '#ffffff', '#7fd4ff'] as const;

// 몸 크기 배율: 신는 순간 SHOES_GROW_SECONDS 동안 커지고, 끝나기 직전 같은 시간 동안 작아진다
export function shoesScale(world: RunnerWorld): number {
  'worklet';
  if (world.shoes <= 0) return 1;
  const grow = Math.min(1, (SHOES_SECONDS - world.shoes) / SHOES_GROW_SECONDS, world.shoes / SHOES_GROW_SECONDS);
  return 1 + (SHOES_SCALE - 1) * Math.max(0, grow);
}

// 운동화를 신는다 (이미 신고 있으면 시간을 다시 가득). 자전거를 타고 있었으면 내린다 (번개 운동화 상태만 남음)
export function putOnShoes(world: RunnerWorld, events: RunnerEvent[]): void {
  'worklet';
  world.bike = false;
  world.shoes = SHOES_SECONDS;
  events.push({ type: 'shoes' });
}

// 남은 시간 줄이기와 발밑 번개 불꽃
export function updateShoes(world: RunnerWorld, dt: number, events: RunnerEvent[]): void {
  'worklet';
  if (world.shoes <= 0) return;
  world.shoes = Math.max(0, world.shoes - dt);
  if (world.shoes === 0) {
    // 벗겨진 뒤 바로 부딪히지 않게 잠깐 무적 (쓰러졌다 다시 할 때처럼 깜빡임, 2026-12-20 사용자 요청)
    world.invincible = Math.max(world.invincible, SHOES_AFTER_INVINCIBLE);
    events.push({ type: 'shoesEnd' });
    return;
  }
  // 1초에 열 번쯤 발밑에서 불꽃이 튄다
  if (Math.floor(world.time * 10) !== Math.floor((world.time - dt) * 10)) {
    spawnBurst(world.particles, {
      x: world.distance - world.scroll + PLAYER_SIZE.width * 0.3, y: world.player.y - 4, count: 3, colors: SPARK_COLORS,
      speed: 120, upward: true, size: 3, life: 0.3, gravity: false,
    });
  }
}
