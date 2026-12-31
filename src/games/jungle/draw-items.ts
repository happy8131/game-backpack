import type { DrawContext } from '../action/drawing';
import { isBarrel } from './carry-specs';
import { drawFrame } from './dots';
import { drawBarrel } from './draw-barrel';
import { HERO_SPECS } from './heroes';
import { JUNGLE_WORLD_SIZE } from './physics';
import { PICKUP_SECONDS } from './pickups';
import type { JungleSprites } from './sprites';
import type { StageSpriteName } from './stage-sprites';
import type { JungleWorld } from './world';

// 과일·풍선·글자 메달·조각상·코코넛 (worklet, 2026-12-31 도트로 바꿈): 제자리에서 빙글 돌고 둘레가 반짝인다

// 한 바퀴 16칸, 한 칸 70ms
const TURN = 16;
const TURN_SPEED = 1 / 0.07;
const BURST = 6;

const BALLOONS = { red: 'item-balloon-red', green: 'item-balloon-green', blue: 'item-balloon-blue' } as const;
const MEDALS: readonly StageSpriteName[] = ['item-medal-1', 'item-medal-2', 'item-medal-3', 'item-medal-4'];

function visible(world: JungleWorld, x: number): boolean {
  'worklet';
  return x > world.cameraX - 40 && x < world.cameraX + JUNGLE_WORLD_SIZE.width + 40;
}

// index로 도는 때를 어긋나게 해서 기계처럼 보이지 않게
function drawTurning(
  ctx: DrawContext,
  world: JungleWorld,
  sprites: JungleSprites,
  name: StageSpriteName,
  index: number,
  x: number,
  y: number,
  sparkle: number
): void {
  'worklet';
  const step = Math.floor(world.time * TURN_SPEED);
  drawFrame(ctx, sprites[name], (step + index * 3) % TURN, TURN, x, y);
  drawFrame(ctx, sprites['item-twinkle'], (step + index * 5) % TURN, TURN, x, y, { scale: sparkle });
}

export function drawFruits(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.fruits.length; i++) {
    const fruit = world.fruits[i];
    if (fruit.taken || !visible(world, fruit.x)) continue;
    const y = fruit.y + Math.sin(world.time * 4 + i) * 1.3;
    const bunch = fruit.value > 1;
    drawTurning(ctx, world, sprites, bunch ? 'item-bunch' : 'item-fruit', i, fruit.x, y, bunch ? 1.3 : 0.9);
  }
}

// 풍선: 둥실둥실 (끈까지 한 그림이라 가운데를 조금 내린다)
export function drawBalloons(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.balloons.length; i++) {
    const balloon = world.balloons[i];
    if (balloon.taken || !visible(world, balloon.x)) continue;
    const y = balloon.y + Math.sin(world.time * 2 + i) * 4;
    drawTurning(ctx, world, sprites, BALLOONS[balloon.kind], i, balloon.x, y + 6, 1.1);
  }
}

export function drawLetters(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.letters.length; i++) {
    const letter = world.letters[i];
    if (letter.taken || !visible(world, letter.x)) continue;
    drawTurning(ctx, world, sprites, MEDALS[i % 4], i, letter.x, letter.y + Math.sin(world.time * 3 + i) * 3, 1.1);
  }
}

// 조각상 그림의 아래 끝(받침)이 y에 오게
const STATUE_HALF = 18.5;

export function drawStatues(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.statues.length; i++) {
    const statue = world.statues[i];
    if (statue.taken || !visible(world, statue.x)) continue;
    drawTurning(ctx, world, sprites, `item-statue-${statue.kind}`, i, statue.x, statue.y - STATUE_HALF, 1.3);
  }
}

// 조각상을 먹으면 잠깐, 위쪽에 모은 칸 셋 (화면 기준)
export function drawStatueSlots(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  if (world.statueShow <= 0) return;
  const alpha = Math.min(1, world.statueShow * 2);
  for (let i = 0; i < world.statues.length; i++) {
    const statue = world.statues[i];
    const x = JUNGLE_WORLD_SIZE.width / 2 + (i - (world.statues.length - 1) / 2) * 44;
    drawFrame(ctx, sprites[`item-statue-${statue.kind}`], 0, TURN, x, 48, { alpha: statue.taken ? alpha : alpha * 0.22 });
  }
}

export function drawPickups(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.pickups.length; i++) {
    const spot = world.pickups[i];
    drawFrame(ctx, sprites['item-burst'], Math.min(BURST - 1, Math.floor((spot.time / PICKUP_SECONDS) * BURST)), BURST, spot.x, spot.y);
  }
}

// 곰이 머리 위로 든 물건은 그림 손 위에 놓이게 판정 자리보다 조금 위에 그린다
const OVERHEAD_LIFT = 8;

export function drawCoconuts(ctx: DrawContext, world: JungleWorld, sprites: JungleSprites): void {
  'worklet';
  for (let i = 0; i < world.coconuts.length; i++) {
    const coconut = world.coconuts[i];
    if (coconut.state === 'broken' || !visible(world, coconut.x)) continue;
    const lift = coconut.state === 'held' && HERO_SPECS[world.hero].carryOverhead ? OVERHEAD_LIFT : 0;
    const y = coconut.y - lift;
    if (isBarrel(coconut.kind)) {
      // 날다람쥐가 안은 통은 몸 그림에 같이 있다 (draw-player)
      if (coconut.state === 'held' && !HERO_SPECS[world.hero].carryOverhead) continue;
      drawBarrel(ctx, sprites, coconut);
    } else {
      // 짝 상자: 혼자일 때 바닥에 놓인 상자는 살짝 흔들려 눈에 띄게
      const wobble = coconut.state === 'idle' && world.partner === null ? Math.sin(world.time * 10) * 1.5 : 0;
      drawFrame(ctx, sprites['crate-partner'], 0, 1, coconut.x + wobble, y - 3);
    }
    // 바닥에 놓인 것은 반짝인다 (집을 수 있다는 표시)
    if (coconut.state === 'idle') {
      drawFrame(ctx, sprites['item-twinkle'], (Math.floor(world.time * TURN_SPEED) + i * 5) % TURN, TURN, coconut.x, y - 2, { scale: isBarrel(coconut.kind) ? 1.4 : 0.9 });
    }
  }
}
