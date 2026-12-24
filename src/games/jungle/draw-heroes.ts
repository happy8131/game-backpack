import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import type { HeroKind } from './heroes';
import { PLAYER_HEIGHT, ROLL_HEIGHT } from './physics';

// 두 주인공 모양 (코드 그림, 19-3d에서 그림으로 바꿈). x = 발 가운데, y = 발바닥
// pose: 걷기 흔들림(swing), 코코넛을 머리 위로(armsUp) / 몸 앞에(armsFront), 활강(gliding)

export type HeroPose = { swing: number; armsUp: boolean; armsFront: boolean; gliding: boolean };

const BEAR = { fur: '#a8713f', dark: '#7d5128', muzzle: '#f1d3a8' };
const SQUIRREL = { fur: '#c98a4b', dark: '#8f5a2a', belly: '#f6e2c2', membrane: '#e0b27a' };

function drawBear(ctx: DrawContext, x: number, y: number, face: number, pose: HeroPose): void {
  'worklet';
  const swing = pose.swing;
  const top = y - PLAYER_HEIGHT;
  // 다리 (번갈아 앞뒤로)
  fillBox(ctx, { x: x - 8 + swing, y: y - 8, width: 7, height: 8 }, BEAR.dark, 3);
  fillBox(ctx, { x: x + 1 - swing, y: y - 8, width: 7, height: 8 }, BEAR.dark, 3);
  // 몸통
  fillBox(ctx, { x: x - 10, y: top + 11, width: 20, height: 15 }, BEAR.fur, 7);
  fillCircle(ctx, { x, y: top + 19, radius: 5 }, BEAR.muzzle);
  // 머리
  fillCircle(ctx, { x: x + face * 1, y: top + 8, radius: 9 }, BEAR.fur);
  fillCircle(ctx, { x: x - 6, y: top + 1, radius: 3.5 }, BEAR.dark);
  fillCircle(ctx, { x: x + 6, y: top + 1, radius: 3.5 }, BEAR.dark);
  fillCircle(ctx, { x: x + face * 6, y: top + 10, radius: 3.5 }, BEAR.muzzle);
  fillCircle(ctx, { x: x + face * 8, y: top + 9, radius: 1.4 }, '#2a1a10');
  fillCircle(ctx, { x: x + face * 3, y: top + 6, radius: 1.4 }, '#2a1a10');
  // 팔: 들고 있으면 위로, 아니면 옆으로 흔들
  if (pose.armsUp) {
    fillBox(ctx, { x: x - 11, y: top - 2, width: 5, height: 14 }, BEAR.dark, 2.5);
    fillBox(ctx, { x: x + 6, y: top - 2, width: 5, height: 14 }, BEAR.dark, 2.5);
  } else {
    fillBox(ctx, { x: x - 13, y: top + 13 - swing * 0.5, width: 5, height: 10 }, BEAR.dark, 2.5);
    fillBox(ctx, { x: x + 8, y: top + 13 + swing * 0.5, width: 5, height: 10 }, BEAR.dark, 2.5);
  }
}

function drawSquirrel(ctx: DrawContext, x: number, y: number, face: number, pose: HeroPose): void {
  'worklet';
  const swing = pose.swing;
  const top = y - PLAYER_HEIGHT + 3;
  // 크고 복슬복슬한 꼬리 (등 뒤로 말림)
  fillCircle(ctx, { x: x - face * 11, y: top + 10, radius: 8 }, SQUIRREL.dark);
  fillCircle(ctx, { x: x - face * 13, y: top + 2, radius: 6 }, SQUIRREL.fur);
  if (pose.gliding) {
    // 활강: 팔다리 사이 막을 넓게 편다
    fillPolygon(
      ctx,
      [
        [x - 16, top + 10],
        [x + 16, top + 10],
        [x + 13, top + 22],
        [x - 13, top + 22],
      ],
      SQUIRREL.membrane
    );
  }
  // 다리
  fillBox(ctx, { x: x - 6 + swing, y: y - 7, width: 5, height: 7 }, SQUIRREL.dark, 2.5);
  fillBox(ctx, { x: x + 1 - swing, y: y - 7, width: 5, height: 7 }, SQUIRREL.dark, 2.5);
  // 몸통 (곰보다 날씬하게)
  fillBox(ctx, { x: x - 7, y: top + 10, width: 14, height: 14 }, SQUIRREL.fur, 6);
  fillBox(ctx, { x: x - 4, y: top + 13, width: 8, height: 9 }, SQUIRREL.belly, 4);
  // 머리, 뾰족한 귀
  fillCircle(ctx, { x: x + face * 1, y: top + 6, radius: 7 }, SQUIRREL.fur);
  fillPolygon(
    ctx,
    [
      [x - 6, top + 1],
      [x - 4, top - 6],
      [x - 1, top],
    ],
    SQUIRREL.dark
  );
  fillPolygon(
    ctx,
    [
      [x + 1, top],
      [x + 4, top - 6],
      [x + 6, top + 1],
    ],
    SQUIRREL.dark
  );
  fillCircle(ctx, { x: x + face * 5, y: top + 8, radius: 2.6 }, SQUIRREL.belly);
  fillCircle(ctx, { x: x + face * 7, y: top + 7, radius: 1.1 }, '#2a1a10');
  fillCircle(ctx, { x: x + face * 3, y: top + 4, radius: 1.3 }, '#2a1a10');
  // 팔: 코코넛을 몸 앞에 들면 앞으로 뻗는다
  if (pose.armsFront) {
    fillBox(ctx, { x: x + (face > 0 ? 3 : -13), y: top + 13, width: 10, height: 4 }, SQUIRREL.dark, 2);
  } else if (pose.gliding) {
    fillBox(ctx, { x: x - 17, y: top + 9, width: 6, height: 4 }, SQUIRREL.dark, 2);
    fillBox(ctx, { x: x + 11, y: top + 9, width: 6, height: 4 }, SQUIRREL.dark, 2);
  } else {
    fillBox(ctx, { x: x - 10, y: top + 13 - swing * 0.5, width: 4, height: 8 }, SQUIRREL.dark, 2);
    fillBox(ctx, { x: x + 6, y: top + 13 + swing * 0.5, width: 4, height: 8 }, SQUIRREL.dark, 2);
  }
}

export function drawHero(ctx: DrawContext, kind: HeroKind, x: number, y: number, face: number, pose: HeroPose): void {
  'worklet';
  if (kind === 'bear') drawBear(ctx, x, y, face, pose);
  else drawSquirrel(ctx, x, y, face, pose);
}

// 구르는 모습: 곰은 앞구르기 공, 날다람쥐는 꼬리가 같이 도는 바퀴
export function drawHeroBall(ctx: DrawContext, kind: HeroKind, x: number, y: number, spin: number): void {
  'worklet';
  const r = ROLL_HEIGHT / 2;
  const cy = y - r;
  if (kind === 'bear') {
    fillCircle(ctx, { x, y: cy, radius: r }, BEAR.fur);
    fillCircle(ctx, { x: x + Math.cos(spin) * r * 0.7, y: cy + Math.sin(spin) * r * 0.7, radius: 3.5 }, BEAR.dark);
    fillCircle(ctx, { x: x + Math.cos(spin + 2.4) * r * 0.55, y: cy + Math.sin(spin + 2.4) * r * 0.55, radius: 4 }, BEAR.muzzle);
    return;
  }
  fillCircle(ctx, { x, y: cy, radius: r - 1 }, SQUIRREL.fur);
  fillCircle(ctx, { x: x + Math.cos(spin) * r * 0.75, y: cy + Math.sin(spin) * r * 0.75, radius: 5 }, SQUIRREL.dark);
  fillCircle(ctx, { x: x + Math.cos(spin + Math.PI) * r * 0.5, y: cy + Math.sin(spin + Math.PI) * r * 0.5, radius: 3 }, SQUIRREL.belly);
}
