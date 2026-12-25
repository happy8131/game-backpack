import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { ENEMY_DEFEAT_SECONDS, ENEMY_SPECS } from './enemy-specs';
import type { JungleEnemy, JungleWorld } from './world';

// 적 (코드 그림, 19-3d에서 그림으로 바꿈). 걷는 적은 x 방향을 보고, 쓰러지면 뒤집혀 떨어진다

function drawMole(ctx: DrawContext, x: number, y: number, face: number, step: number): void {
  'worklet';
  fillBox(ctx, { x: x - 12, y: y - 18, width: 24, height: 18 }, '#7b5a48', 9);
  fillCircle(ctx, { x: x + face * 10, y: y - 9, radius: 4 }, '#f2a0a0');
  fillCircle(ctx, { x: x + face * 5, y: y - 13, radius: 1.6 }, '#1a1a1a');
  fillBox(ctx, { x: x - 9 + step, y: y - 3, width: 6, height: 3 }, '#f2a0a0', 1.5);
  fillBox(ctx, { x: x + 3 - step, y: y - 3, width: 6, height: 3 }, '#f2a0a0', 1.5);
}

function drawFrog(ctx: DrawContext, x: number, y: number, face: number): void {
  'worklet';
  fillBox(ctx, { x: x - 11, y: y - 14, width: 22, height: 14 }, '#3fa34d', 7);
  fillCircle(ctx, { x: x - 5, y: y - 15, radius: 4 }, '#3fa34d');
  fillCircle(ctx, { x: x + 5, y: y - 15, radius: 4 }, '#3fa34d');
  fillCircle(ctx, { x: x - 5 + face, y: y - 16, radius: 1.8 }, '#1a1a1a');
  fillCircle(ctx, { x: x + 5 + face, y: y - 16, radius: 1.8 }, '#1a1a1a');
  fillBox(ctx, { x: x - 6, y: y - 6, width: 12, height: 3 }, '#c7f0a0', 1.5);
}

function drawBeetle(ctx: DrawContext, x: number, y: number, face: number, step: number): void {
  'worklet';
  fillBox(ctx, { x: x - 14, y: y - 18, width: 28, height: 16 }, '#2b4a8a', 8);
  // 반짝이는 투구 (곰만 밟아 잡는 단단한 적)
  fillBox(ctx, { x: x - 11, y: y - 20, width: 22, height: 7 }, '#9aa7b8', 4);
  fillBox(ctx, { x: x - 7, y: y - 19, width: 6, height: 2 }, '#e6edf5', 1);
  fillCircle(ctx, { x: x + face * 13, y: y - 9, radius: 4 }, '#1e335f');
  fillBox(ctx, { x: x - 10 + step, y: y - 3, width: 4, height: 3 }, '#1a1a1a');
  fillBox(ctx, { x: x + 6 - step, y: y - 3, width: 4, height: 3 }, '#1a1a1a');
}

function drawWasp(ctx: DrawContext, x: number, y: number, face: number, time: number): void {
  'worklet';
  const flap = Math.sin(time * 40) * 3;
  fillCircle(ctx, { x: x - 3, y: y - 8 - flap, radius: 6 }, 'rgba(232,244,255,0.8)');
  fillCircle(ctx, { x: x + 4, y: y - 8 + flap, radius: 6 }, 'rgba(232,244,255,0.8)');
  fillBox(ctx, { x: x - 10, y: y - 6, width: 20, height: 12 }, '#ffc21a', 6);
  fillBox(ctx, { x: x - 3, y: y - 6, width: 3, height: 12 }, '#2a2a2a');
  fillBox(ctx, { x: x + 3, y: y - 6, width: 3, height: 12 }, '#2a2a2a');
  // 침 (밟거나 굴러 닿으면 다친다)
  fillPolygon(ctx, [[x - face * 10, y - 2], [x - face * 16, y], [x - face * 10, y + 2]], '#2a2a2a');
  fillCircle(ctx, { x: x + face * 8, y: y - 2, radius: 1.6 }, '#1a1a1a');
}

// 앵무새: 빨간 몸, 노란 부리, 파닥이는 날개
function drawParrot(ctx: DrawContext, x: number, y: number, face: number, time: number): void {
  'worklet';
  const flap = Math.sin(time * 18) * 5;
  fillPolygon(ctx, [[x - 4, y - 2], [x - face * 4 - 10, y - 8 - flap], [x + 4, y - 4]], '#2f7fd6');
  fillBox(ctx, { x: x - 11, y: y - 9, width: 22, height: 16 }, '#e5484d', 8);
  fillPolygon(ctx, [[x - face * 9, y + 3], [x - face * 16, y + 9], [x - face * 7, y + 7]], '#3fa34d');
  fillCircle(ctx, { x: x + face * 7, y: y - 6, radius: 6 }, '#e5484d');
  fillPolygon(ctx, [[x + face * 11, y - 8], [x + face * 17, y - 4], [x + face * 11, y - 1]], '#ffc21a');
  fillCircle(ctx, { x: x + face * 8, y: y - 8, radius: 1.6 }, '#1a1a1a');
}

function drawOne(ctx: DrawContext, enemy: JungleEnemy, world: JungleWorld): void {
  'worklet';
  const toPlayer = world.player.x < enemy.x ? -1 : 1;
  const face = enemy.kind === 'frog' || enemy.kind === 'wasp' || enemy.kind === 'parrot' ? toPlayer : enemy.vx >= 0 ? 1 : -1;
  const step = Math.sin(world.time * 12 + enemy.baseX) * 2;
  switch (enemy.kind) {
    case 'mole':
      drawMole(ctx, enemy.x, enemy.y, face, step);
      break;
    case 'frog':
      drawFrog(ctx, enemy.x, enemy.y, face);
      break;
    case 'beetle':
      drawBeetle(ctx, enemy.x, enemy.y, face, step);
      break;
    case 'wasp':
      drawWasp(ctx, enemy.x, enemy.y, face, world.time);
      break;
    case 'parrot':
      drawParrot(ctx, enemy.x, enemy.y, face, world.time);
      break;
  }
}

export function drawEnemies(ctx: DrawContext, world: JungleWorld): void {
  'worklet';
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (enemy.x < world.cameraX - 40 || enemy.x > world.cameraX + 630) continue;
    if (!enemy.alive) {
      if (enemy.defeatTime > ENEMY_DEFEAT_SECONDS) continue;
      // 뒤집혀 날아가며 떨어진다
      const spec = ENEMY_SPECS[enemy.kind];
      ctx.canvas.save();
      ctx.canvas.translate(enemy.x, enemy.y - spec.height / 2);
      ctx.canvas.rotate(180, 0, 0);
      ctx.canvas.translate(-enemy.x, -(enemy.y - spec.height / 2));
      drawOne(ctx, enemy, world);
      ctx.canvas.restore();
      continue;
    }
    drawOne(ctx, enemy, world);
  }
}
