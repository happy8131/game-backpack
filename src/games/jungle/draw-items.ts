import { fillCircle, type DrawContext } from '../action/drawing';
import { drawPartnerCrate } from './draw-boxes';
import { HERO_SPECS } from './heroes';
import { BALLOON_RADIUS, COCONUT_RADIUS, FRUIT_RADIUS } from './physics';
import type { JungleWorld } from './world';

// 과일·풍선·코코넛 (코드 그림)

// 큰 송이: 과일 다섯 개를 뭉쳐 그린다
function drawFruitBunch(ctx: DrawContext, x: number, y: number): void {
  'worklet';
  const r = FRUIT_RADIUS * 0.9;
  const spots = [[-r, r * 0.6], [r, r * 0.6], [0, r * 0.9], [-r * 0.5, -r * 0.4], [r * 0.5, -r * 0.4]];
  for (let k = 0; k < spots.length; k++) {
    fillCircle(ctx, { x: x + spots[k][0], y: y + spots[k][1], radius: r }, '#ff8a1c');
    fillCircle(ctx, { x: x + spots[k][0] - 2, y: y + spots[k][1] - 2, radius: 2 }, '#ffd08a');
  }
  fillCircle(ctx, { x, y: y - r * 1.4, radius: 3 }, '#3f9a2f');
  fillCircle(ctx, { x: x + 4, y: y - r * 1.6, radius: 2.5 }, '#3f9a2f');
}

const BALLOON_COLORS = { red: '#ff4b4b', green: '#3fc95a', blue: '#4b8cff' } as const;

// 풍선: 둥실둥실, 아래에 짧은 끈
export function drawBalloons(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.balloons.length; i++) {
    const balloon = world.balloons[i];
    if (balloon.taken) continue;
    if (balloon.x < world.cameraX - 20 || balloon.x > world.cameraX + 620) continue;
    const y = balloon.y + Math.sin(world.time * 2 + i) * 4;
    const r = BALLOON_RADIUS;
    for (let k = 0; k < 4; k++) {
      fillCircle(ctx, { x: balloon.x + Math.sin(world.time * 3 + k) * 1.2, y: y + r + 2 + k * 3, radius: 0.9 }, '#ffffff');
    }
    fillCircle(ctx, { x: balloon.x, y: y + r - 1, radius: 2.2 }, BALLOON_COLORS[balloon.kind]);
    fillCircle(ctx, { x: balloon.x, y, radius: r }, BALLOON_COLORS[balloon.kind]);
    fillCircle(ctx, { x: balloon.x - r * 0.35, y: y - r * 0.4, radius: r * 0.28 }, '#ffffffaa');
  }
}

export function drawFruits(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const bob = Math.sin(world.time * 4) * 1.5;
  for (let i = 0; i < world.fruits.length; i++) {
    const fruit = world.fruits[i];
    if (fruit.taken) continue;
    if (fruit.x < world.cameraX - 20 || fruit.x > world.cameraX + 620) continue;
    const y = fruit.y + bob;
    if (fruit.value > 1) {
      drawFruitBunch(ctx, fruit.x, y);
      continue;
    }
    fillCircle(ctx, { x: fruit.x, y, radius: FRUIT_RADIUS }, '#ff8a1c');
    fillCircle(ctx, { x: fruit.x - 2.5, y: y - 2.5, radius: 2.5 }, '#ffd08a');
    fillCircle(ctx, { x: fruit.x + 3, y: y - FRUIT_RADIUS, radius: 2.5 }, '#3f9a2f');
  }
}

// 곰이 머리 위로 든 물건은 그림 손 위에 놓이게 판정 자리보다 조금 위에 그린다
const OVERHEAD_LIFT = 8;

export function drawCoconuts(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state === 'broken') continue;
    const lift = coconut.state === 'held' && HERO_SPECS[world.hero].carryOverhead ? OVERHEAD_LIFT : 0;
    const y = coconut.y - lift;
    if (coconut.kind === 'partner') {
      // 짝 상자: 혼자일 때 바닥에 놓인 상자는 살짝 흔들려 눈에 띄게
      const wobble = coconut.state === 'idle' && world.partner === null ? Math.sin(world.time * 10) * 1.5 : 0;
      drawPartnerCrate(ctx, coconut.x + wobble, y, 20);
      continue;
    }
    const r = COCONUT_RADIUS;
    fillCircle(ctx, { x: coconut.x, y, radius: r }, '#6b4220');
    // 구멍 세 개가 굴러가며 돈다
    for (let k = 0; k < 3; k++) {
      const angle = coconut.spin + (k * Math.PI * 2) / 3;
      fillCircle(ctx, { x: coconut.x + Math.cos(angle) * r * 0.45, y: y + Math.sin(angle) * r * 0.45, radius: 1.6 }, '#3a220e');
    }
    // 바닥에 놓인 코코넛 위에 반짝이 (집을 수 있다는 표시)
    if (coconut.state === 'idle') {
      const glow = 0.5 + Math.sin(world.time * 5) * 0.5;
      fillCircle(ctx, { x: coconut.x - 3, y: y - 3, radius: 1.5 + glow }, '#fff6d8');
    }
  }
}
