import type { EnemyKind } from './enemies';
import {
  BUBBLE_WORLD_SIZE,
  FRUIT_RAIN_COUNT,
  FRUIT_RAIN_GAP_SECONDS,
  FRUIT_RAIN_SECONDS,
  TILE,
  TREAT_LIFE_SECONDS,
  TREAT_SIZE,
} from './physics';
import type { BubbleWorld } from './world';

// 과일 비 (worklet, 2026-12-18 사용자 요청): 보스를 쓰러뜨리면 천장 아래에서 판 전체로 과일이 우수수 떨어진다.
// 쓰러뜨린 뒤 FRUIT_RAIN_SECONDS 안에 주워야 하고, 그때 다 같이 사라진다 (마지막 2초 깜빡임)

// 떨어뜨릴 과일 모양 (복숭아·딸기·수박)
const FRUITS: readonly EnemyKind[] = ['jelly', 'puffer', 'dart'];

export function startFruitRain(world: BubbleWorld): void {
  'worklet';
  world.fruitRainLeft = FRUIT_RAIN_COUNT;
  world.fruitRainTimer = 0;
}

export function updateFruitRain(world: BubbleWorld, dt: number): void {
  'worklet';
  if (world.fruitRainLeft <= 0) return;
  world.fruitRainTimer -= dt;
  while (world.fruitRainTimer <= 0 && world.fruitRainLeft > 0) {
    world.fruitRainTimer += FRUIT_RAIN_GAP_SECONDS;
    world.fruitRainLeft -= 1;
    const margin = TILE + TREAT_SIZE;
    const x = margin + Math.random() * (BUBBLE_WORLD_SIZE.width - margin * 2);
    // 쓰러뜨린 때부터 FRUIT_RAIN_SECONDS가 지나면 사라지도록 나이를 맞춘다
    const elapsed = world.time - world.lastKillAt;
    world.treats.push({
      kind: FRUITS[Math.floor(Math.random() * FRUITS.length)],
      x,
      y: TILE + TREAT_SIZE,
      vy: -80 - Math.random() * 120,
      grounded: false,
      airTime: 0,
      age: TREAT_LIFE_SECONDS - (FRUIT_RAIN_SECONDS - elapsed),
      rain: true,
    });
  }
}
