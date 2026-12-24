import { fillCircle, type DrawContext } from '../action/drawing';
import { COCONUT_RADIUS, FRUIT_RADIUS } from './physics';
import type { JungleWorld } from './world';

// 과일·코코넛 (코드 그림)

export function drawFruits(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const bob = Math.sin(world.time * 4) * 1.5;
  for (let i = 0; i < world.fruits.length; i++) {
    const fruit = world.fruits[i];
    if (fruit.taken) continue;
    if (fruit.x < world.cameraX - 20 || fruit.x > world.cameraX + 620) continue;
    const y = fruit.y + bob;
    fillCircle(ctx, { x: fruit.x, y, radius: FRUIT_RADIUS }, '#ff8a1c');
    fillCircle(ctx, { x: fruit.x - 2.5, y: y - 2.5, radius: 2.5 }, '#ffd08a');
    fillCircle(ctx, { x: fruit.x + 3, y: y - FRUIT_RADIUS, radius: 2.5 }, '#3f9a2f');
  }
}

export function drawCoconuts(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state === 'broken') continue;
    const r = COCONUT_RADIUS;
    fillCircle(ctx, { x: coconut.x, y: coconut.y, radius: r }, '#6b4220');
    // 구멍 세 개가 굴러가며 돈다
    for (let k = 0; k < 3; k++) {
      const angle = coconut.spin + (k * Math.PI * 2) / 3;
      fillCircle(ctx, { x: coconut.x + Math.cos(angle) * r * 0.45, y: coconut.y + Math.sin(angle) * r * 0.45, radius: 1.6 }, '#3a220e');
    }
    // 바닥에 놓인 코코넛 위에 반짝이 (집을 수 있다는 표시)
    if (coconut.state === 'idle') {
      const glow = 0.5 + Math.sin(world.time * 5) * 0.5;
      fillCircle(ctx, { x: coconut.x - 3, y: coconut.y - 3, radius: 1.5 + glow }, '#fff6d8');
    }
  }
}
