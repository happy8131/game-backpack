import { ClipOp } from '@shopify/react-native-skia';
import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { BOSS_HEIGHT, BOSS_WIDTH } from './boss-mole';
import { JUNGLE_WORLD_SIZE } from './physics';
import { drawBatBoss } from './draw-boss-bat';
import { drawQueenBoss } from './draw-boss-queen';
import { drawTurtleBoss } from './draw-boss-turtle';
import type { JungleWorld } from './world';

// 보스 그리기 (코드 그림, 19-3d에서 그림으로). 큰 두더지 대장: 땅속이면 흙더미, 웃으면 입을 크게 벌리고 흔들린다. 큰 박쥐 왕은 draw-boss-bat

function drawMound(ctx: DrawContext, x: number, y: number, time: number): void {
  'worklet';
  const wobble = Math.sin(time * 20) * 2;
  fillBox(ctx, { x: x - 26, y: y - 12 + wobble, width: 52, height: 14 }, '#7a4e26', 7);
  fillCircle(ctx, { x: x - 12, y: y - 12 + wobble, radius: 5 }, '#9a6a3a');
  fillCircle(ctx, { x: x + 10, y: y - 14 - wobble, radius: 4 }, '#9a6a3a');
}

function drawBody(ctx: DrawContext, x: number, y: number, face: number, laughing: boolean, hurt: boolean, time: number): void {
  'worklet';
  const shake = laughing ? Math.sin(time * 30) * 2 : 0;
  const top = y - BOSS_HEIGHT;
  const body = hurt && Math.floor(time * 16) % 2 === 0 ? '#c9a090' : '#6e4e3c';
  fillBox(ctx, { x: x - BOSS_WIDTH / 2 + shake, y: top, width: BOSS_WIDTH, height: BOSS_HEIGHT }, body, 20);
  // 배
  fillBox(ctx, { x: x - 14 + shake, y: top + 18, width: 28, height: 22 }, '#a98668', 12);
  // 코, 눈
  fillCircle(ctx, { x: x + face * 22 + shake, y: top + 18, radius: 7 }, '#f2a0a0');
  fillCircle(ctx, { x: x + face * 10 + shake, y: top + 11, radius: 2.6 }, '#1a1a1a');
  fillCircle(ctx, { x: x + face * 2 + shake, y: top + 11, radius: 2.6 }, '#1a1a1a');
  // 입: 웃으면 크게 벌린다 (이때 밟을 수 있다)
  if (laughing) fillBox(ctx, { x: x + face * 8 - 7 + shake, y: top + 22, width: 14, height: 10 }, '#5a1a1a', 5);
  else fillBox(ctx, { x: x + face * 8 - 6 + shake, y: top + 24, width: 12, height: 3 }, '#3a2a20', 1.5);
  // 왕관
  fillPolygon(
    ctx,
    [
      [x - 12 + shake, top + 2],
      [x - 12 + shake, top - 10],
      [x - 6 + shake, top - 4],
      [x + shake, top - 13],
      [x + 6 + shake, top - 4],
      [x + 12 + shake, top - 10],
      [x + 12 + shake, top + 2],
    ],
    '#ffd23f'
  );
  // 큰 발톱
  fillBox(ctx, { x: x + face * 20 - 6 + shake, y: y - 8, width: 12, height: 8 }, '#f2d0b0', 3);
  fillBox(ctx, { x: x - face * 16 - 6 + shake, y: y - 8, width: 12, height: 8 }, '#f2d0b0', 3);
}

export function drawBoss(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const boss = world.boss;
  if (!boss) return;
  if (boss.kind === 'bat') {
    drawBatBoss(ctx, boss, world.time);
    return;
  }
  if (boss.kind === 'queen') {
    if (boss.state === 'defeated') {
      // 뒤집혀 떨어진다
      ctx.canvas.save();
      ctx.canvas.rotate(180, boss.x, boss.y);
      drawQueenBoss(ctx, boss, world.time);
      ctx.canvas.restore();
      return;
    }
    drawQueenBoss(ctx, boss, world.time);
    return;
  }
  if (boss.kind === 'turtle') {
    if (boss.state === 'defeated') {
      // 뒤집혀 가라앉는다
      ctx.canvas.save();
      ctx.canvas.translate(boss.x, boss.y - 20);
      ctx.canvas.rotate(180, 0, 0);
      ctx.canvas.translate(-boss.x, -(boss.y - 20));
      drawTurtleBoss(ctx, { ...boss, groundY: boss.y }, world.time);
      ctx.canvas.restore();
      return;
    }
    drawTurtleBoss(ctx, boss, world.time);
    return;
  }
  switch (boss.state) {
    case 'wait':
      return;
    case 'burrow':
      drawMound(ctx, boss.x, boss.groundY, world.time);
      return;
    case 'defeated': {
      ctx.canvas.save();
      ctx.canvas.translate(boss.x, boss.y - BOSS_HEIGHT / 2);
      ctx.canvas.rotate(180, 0, 0);
      ctx.canvas.translate(-boss.x, -(boss.y - BOSS_HEIGHT / 2));
      drawBody(ctx, boss.x, boss.y, boss.facing, false, false, world.time);
      ctx.canvas.restore();
      return;
    }
    case 'emerge': {
      // 땅에서 솟아오른다
      const rise = Math.min(1, boss.time / 0.4);
      ctx.canvas.save();
      ctx.canvas.clipRect({ x: boss.x - 60, y: boss.y - 80, width: 120, height: 80 }, ClipOp.Intersect, true);
      drawBody(ctx, boss.x, boss.y + BOSS_HEIGHT * (1 - rise), boss.facing, false, false, world.time);
      ctx.canvas.restore();
      return;
    }
    default:
      drawBody(ctx, boss.x, boss.y, boss.facing, boss.state === 'laugh', boss.state === 'hurt', world.time);
  }
}

// 화면 위 보스 체력 막대 (화면 기준)
export function drawBossBar(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  const boss = world.boss;
  if (!boss || boss.state === 'wait' || boss.state === 'defeated') return;
  const width = 150;
  const x = (JUNGLE_WORLD_SIZE.width - width) / 2;
  fillBox(ctx, { x: x - 3, y: 8, width: width + 6, height: 14 }, 'rgba(0,0,0,0.45)', 7);
  const cell = width / boss.maxHp;
  for (let i = 0; i < boss.maxHp; i++) {
    fillBox(ctx, { x: x + i * cell + 1, y: 11, width: cell - 2, height: 8 }, i < boss.hp ? '#e5484d' : 'rgba(255,255,255,0.25)', 4);
  }
}
