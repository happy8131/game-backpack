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

// 박쥐 (19-3c2): 쉬는 동안은 날개를 접고 거꾸로 매달려 있다
function drawBat(ctx: DrawContext, x: number, y: number, hanging: boolean, time: number): void {
  'worklet';
  if (hanging) {
    fillBox(ctx, { x: x - 7, y: y - 8, width: 14, height: 16 }, '#5a4470', 6);
    fillCircle(ctx, { x: x - 3, y: y + 3, radius: 1.5 }, '#ffe066');
    fillCircle(ctx, { x: x + 3, y: y + 3, radius: 1.5 }, '#ffe066');
    return;
  }
  const flap = Math.sin(time * 22) * 6;
  fillPolygon(ctx, [[x - 4, y], [x - 16, y - 6 - flap], [x - 12, y + 5]], '#5a4470');
  fillPolygon(ctx, [[x + 4, y], [x + 16, y - 6 - flap], [x + 12, y + 5]], '#5a4470');
  fillCircle(ctx, { x, y, radius: 7 }, '#6b5385');
  fillPolygon(ctx, [[x - 5, y - 4], [x - 4, y - 11], [x - 1, y - 5]], '#6b5385');
  fillPolygon(ctx, [[x + 5, y - 4], [x + 4, y - 11], [x + 1, y - 5]], '#6b5385');
  fillCircle(ctx, { x: x - 2.5, y: y - 1, radius: 1.5 }, '#ffe066');
  fillCircle(ctx, { x: x + 2.5, y: y - 1, radius: 1.5 }, '#ffe066');
}

// 천산갑 (19-3c2): 비늘 등. 몸을 말면 비늘 공이 되어 구른다
function drawPangolin(ctx: DrawContext, x: number, y: number, face: number, curled: boolean, time: number, step: number): void {
  'worklet';
  if (curled) {
    const r = 11;
    fillCircle(ctx, { x, y: y - r, radius: r }, '#a5754a');
    const angle = time * 14 * face;
    for (let k = 0; k < 4; k++) {
      const a = angle + (k * Math.PI) / 2;
      fillCircle(ctx, { x: x + Math.cos(a) * 6, y: y - r + Math.sin(a) * 6, radius: 3.2 }, '#7d5532');
    }
    return;
  }
  fillBox(ctx, { x: x - 15, y: y - 16, width: 30, height: 14 }, '#a5754a', 7);
  for (let k = 0; k < 4; k++) fillCircle(ctx, { x: x - 9 + k * 6, y: y - 14, radius: 3.5 }, '#7d5532');
  fillPolygon(ctx, [[x - face * 13, y - 8], [x - face * 22, y - 4], [x - face * 13, y - 3]], '#a5754a');
  fillCircle(ctx, { x: x + face * 15, y: y - 8, radius: 4.5 }, '#d9b48a');
  fillCircle(ctx, { x: x + face * 16, y: y - 9, radius: 1.3 }, '#1a1a1a');
  fillBox(ctx, { x: x - 10, y: y - 3 + step * 0.5, width: 4, height: 3 }, '#7d5532');
  fillBox(ctx, { x: x + 6, y: y - 3 - step * 0.5, width: 4, height: 3 }, '#7d5532');
}

// 거북 (19-3c3): 초록 등딱지, 물 때는 목을 길게 내밀고 입을 벌린다
function drawTurtle(ctx: DrawContext, x: number, y: number, face: number, biting: boolean, step: number): void {
  'worklet';
  const neck = biting ? 16 : 0;
  fillBox(ctx, { x: x + face * 10 - 4 + (face > 0 ? 0 : -neck), y: y - 12, width: 8 + neck, height: 6 }, '#8fc46a', 3);
  fillCircle(ctx, { x: x + face * (16 + neck), y: y - 10, radius: 5.5 }, '#8fc46a');
  fillCircle(ctx, { x: x + face * (18 + neck), y: y - 12, radius: 1.4 }, '#1a1a1a');
  if (biting) fillPolygon(ctx, [[x + face * (18 + neck), y - 9], [x + face * (24 + neck), y - 6], [x + face * (18 + neck), y - 5]], '#c0392b');
  fillBox(ctx, { x: x - 14, y: y - 18, width: 28, height: 14 }, '#3f7d34', 8);
  fillCircle(ctx, { x: x - 5, y: y - 13, radius: 3 }, '#2f5e27');
  fillCircle(ctx, { x: x + 5, y: y - 13, radius: 3 }, '#2f5e27');
  fillBox(ctx, { x: x - 10, y: y - 5 + step * 0.4, width: 5, height: 5 }, '#8fc46a', 2);
  fillBox(ctx, { x: x + 5, y: y - 5 - step * 0.4, width: 5, height: 5 }, '#8fc46a', 2);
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
    case 'bat':
      drawBat(ctx, enemy.x, enemy.y, enemy.action <= 0, world.time);
      break;
    case 'turtle':
      drawTurtle(ctx, enemy.x, enemy.y, face, enemy.action > 0, step);
      break;
    case 'pangolin':
      drawPangolin(ctx, enemy.x, enemy.y, face, enemy.action > 0, world.time, step);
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
