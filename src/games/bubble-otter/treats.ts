import { fallAndLand, wrapAround, type Body } from './body';
import type { EnemyKind } from './enemies';
import { OTTER_HEIGHT, OTTER_WIDTH, TREAT_LIFE_SECONDS, TREAT_SIZE } from './physics';
import { FRUIT_RAIN_POINTS, TREAT_POINTS } from './scoring';
import type { BubbleEvent, BubbleWorld } from './world';

// 간식 (worklet): 잡은 적이 바뀐 것. 살짝 튀어 올랐다 떨어져 발판에 놓이고, 해달이 닿으면 줍는다
export type Treat = Body & {
  kind: EnemyKind;
  age: number;
  // 보스를 쓰러뜨린 뒤 쏟아진 과일 비인지 (점수가 따로)
  rain: boolean;
};

export function spawnTreat(world: BubbleWorld, kind: EnemyKind, x: number, y: number): void {
  'worklet';
  world.treats.push({ kind, x, y, vy: -260, grounded: false, airTime: 0, age: 0, rain: false });
}

function touchesOtter(world: BubbleWorld, treat: Treat): boolean {
  'worklet';
  const otter = world.otter;
  return (
    Math.abs(treat.x - otter.x) < (OTTER_WIDTH + TREAT_SIZE) / 2 &&
    treat.y > otter.y - OTTER_HEIGHT &&
    treat.y - TREAT_SIZE < otter.y
  );
}

// 간식 움직이기, 줍기, 오래된 간식 없애기
export function updateTreats(world: BubbleWorld, dt: number, events: BubbleEvent[]): void {
  'worklet';
  const kept: Treat[] = [];
  for (const treat of world.treats) {
    treat.age += dt;
    fallAndLand(world.map, treat, TREAT_SIZE / 2, TREAT_SIZE, dt);
    wrapAround(treat, TREAT_SIZE);
    if (touchesOtter(world, treat)) {
      world.score += treat.rain ? FRUIT_RAIN_POINTS : TREAT_POINTS[treat.kind];
      events.push({ type: 'treat' });
      continue;
    }
    if (treat.age < TREAT_LIFE_SECONDS) kept.push(treat);
  }
  world.treats = kept;
}
