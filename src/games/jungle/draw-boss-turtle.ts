import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { TURTLE_SHELL_HEIGHT, TURTLE_SHELL_WIDTH, turtleHeadBox } from './boss-turtle';
import type { JungleBoss } from './world';

// 큰 악어거북 (코드 그림, 19-3d에서 그림으로): 뾰족한 등딱지, 큰 머리. 박히면 머리가 땅에, 맞으면 눈이 X

export function drawTurtleBoss(ctx: DrawContext, boss: JungleBoss, time: number): void {
  'worklet';
  const g = boss.groundY;
  const x = boss.x;
  const face = boss.facing;
  const top = g - TURTLE_SHELL_HEIGHT;
  const step = boss.state === 'walk' ? Math.sin(time * 8) * 2 : 0;
  // 다리
  fillBox(ctx, { x: x - 30, y: g - 12 + step, width: 12, height: 12 }, '#5e7d3a', 4);
  fillBox(ctx, { x: x + 18, y: g - 12 - step, width: 12, height: 12 }, '#5e7d3a', 4);
  // 목과 머리
  const head = turtleHeadBox(boss);
  const neckFrom = x + face * 26;
  const neckTo = head.x + head.width / 2;
  fillBox(ctx, { x: Math.min(neckFrom, neckTo), y: head.y + 4, width: Math.abs(neckTo - neckFrom) + 2, height: 10 }, '#6f8f45', 4);
  fillBox(ctx, head, '#6f8f45', 7);
  const eyeX = head.x + head.width / 2 + face * 3;
  if (boss.state === 'hurt') {
    fillBox(ctx, { x: eyeX - 3, y: head.y + 3, width: 6, height: 2 }, '#1a1a1a');
  } else {
    fillCircle(ctx, { x: eyeX, y: head.y + 5, radius: 2.4 }, '#ffd23f');
    fillCircle(ctx, { x: eyeX, y: head.y + 5, radius: 1.1 }, '#1a1a1a');
  }
  // 부리 (물 때 벌림)
  const tip = face > 0 ? head.x + head.width : head.x;
  const open = boss.state === 'bite' || boss.state === 'stuck' ? 5 : 1;
  fillPolygon(ctx, [[tip - face * 6, head.y + 9], [tip + face * 5, head.y + 12 - open], [tip - face * 6, head.y + 13]], '#3d3020');
  fillPolygon(ctx, [[tip - face * 6, head.y + 14], [tip + face * 4, head.y + 13 + open], [tip - face * 6, head.y + head.height]], '#3d3020');
  // 등딱지와 뿔
  fillBox(ctx, { x: x - TURTLE_SHELL_WIDTH / 2, y: top, width: TURTLE_SHELL_WIDTH, height: TURTLE_SHELL_HEIGHT - 6 }, '#4b5e2e', 18);
  for (let k = -1; k <= 1; k++) {
    fillPolygon(ctx, [[x + k * 20 - 8, top + 6], [x + k * 20, top - 8], [x + k * 20 + 8, top + 6]], '#3a4a22');
  }
  fillBox(ctx, { x: x - TURTLE_SHELL_WIDTH / 2 + 4, y: g - 14, width: TURTLE_SHELL_WIDTH - 8, height: 6 }, '#c9b37a', 3);
}
