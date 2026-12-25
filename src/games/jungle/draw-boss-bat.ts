import { fillBox, fillCircle, fillPolygon, strokeLine, type DrawContext } from '../action/drawing';
import { BAT_BOSS_HEIGHT, BAT_BOSS_WIDTH } from './boss-bat';
import type { JungleBoss } from './world';

// 큰 박쥐 왕 (코드 그림, 19-3d에서 그림으로): 보라 몸, 큰 날개, 왕관. 매달려 있으면 거꾸로, 어지러우면 별이 돈다

function drawBody(ctx: DrawContext, x: number, y: number, face: number, flap: number, dizzy: boolean, time: number): void {
  'worklet';
  const w = BAT_BOSS_WIDTH;
  // 날개 (펄럭임)
  fillPolygon(ctx, [[x - 8, y - 4], [x - w * 0.8, y - 14 - flap], [x - w * 0.6, y + 8], [x - w * 0.35, y + 2]], '#4a2f6b');
  fillPolygon(ctx, [[x + 8, y - 4], [x + w * 0.8, y - 14 - flap], [x + w * 0.6, y + 8], [x + w * 0.35, y + 2]], '#4a2f6b');
  // 몸
  fillBox(ctx, { x: x - 16, y: y - BAT_BOSS_HEIGHT / 2, width: 32, height: BAT_BOSS_HEIGHT }, '#6b4a94', 14);
  // 귀
  fillPolygon(ctx, [[x - 12, y - 12], [x - 9, y - 24], [x - 4, y - 13]], '#6b4a94');
  fillPolygon(ctx, [[x + 12, y - 12], [x + 9, y - 24], [x + 4, y - 13]], '#6b4a94');
  // 왕관
  fillPolygon(ctx, [[x - 7, y - 14], [x - 7, y - 21], [x - 3, y - 17], [x, y - 23], [x + 3, y - 17], [x + 7, y - 21], [x + 7, y - 14]], '#ffd23f');
  // 눈, 이빨
  if (dizzy) {
    strokeLine(ctx, { x: x + face * 6 - 3, y: y - 6 }, { x: x + face * 6 + 3, y: y }, '#ffffff', 2);
    strokeLine(ctx, { x: x + face * 6 + 3, y: y - 6 }, { x: x + face * 6 - 3, y: y }, '#ffffff', 2);
    for (let k = 0; k < 3; k++) {
      const a = time * 6 + (k * Math.PI * 2) / 3;
      fillCircle(ctx, { x: x + Math.cos(a) * 16, y: y - 22 + Math.sin(a) * 4, radius: 2.5 }, '#ffe066');
    }
  } else {
    fillCircle(ctx, { x: x + face * 4 - 4, y: y - 4, radius: 2.6 }, '#ffe066');
    fillCircle(ctx, { x: x + face * 4 + 4, y: y - 4, radius: 2.6 }, '#ffe066');
  }
  fillPolygon(ctx, [[x - 4, y + 4], [x - 2, y + 9], [x, y + 4]], '#ffffff');
  fillPolygon(ctx, [[x + 4, y + 4], [x + 2, y + 9], [x, y + 4]], '#ffffff');
}

export function drawBatBoss(ctx: DrawContext, boss: JungleBoss, time: number): void {
  'worklet';
  const flapSpeed = boss.state === 'swoop' ? 10 : 18;
  const flap = boss.state === 'stunned' || boss.state === 'wait' ? 0 : Math.sin(time * flapSpeed) * 10;
  if (boss.state === 'wait' || boss.state === 'defeated') {
    // 거꾸로 매달림 / 쓰러져 뒤집힘
    ctx.canvas.save();
    ctx.canvas.translate(boss.x, boss.y);
    ctx.canvas.rotate(180, 0, 0);
    ctx.canvas.translate(-boss.x, -boss.y);
    drawBody(ctx, boss.x, boss.y, boss.facing, 0, false, time);
    ctx.canvas.restore();
    if (boss.state === 'wait') fillBox(ctx, { x: boss.x - 2, y: 0, width: 4, height: boss.y - 14 }, '#3a2a20');
    return;
  }
  drawBody(ctx, boss.x, boss.y, boss.facing, flap, boss.state === 'stunned', time);
}
