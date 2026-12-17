import { fillBox, fillCircle, type DrawContext } from '../../action/drawing';
import type { Boss } from '../boss';

// 대왕 문어 그리기 (worklet): 둥근 머리, 아래로 흔들리는 다리 여섯, 큰 눈
const HEAD = '#b05ec9';
const HEAD_ANGRY = '#7f2a9c';
const SPOT = '#d79be8';
const FLASH = '#ffffff';
const EYE_WHITE = '#ffffff';
const EYE = '#1f1a17';

export function drawOctopus(ctx: DrawContext, boss: Boss, flash: boolean, angry: boolean, shake: number): void {
  'worklet';
  const x = boss.x + shake;
  const y = boss.y;
  const color = flash ? FLASH : angry ? HEAD_ANGRY : HEAD;
  for (let leg = 0; leg < 6; leg += 1) {
    const lx = x - 22 + leg * 8.8;
    const sway = Math.sin(boss.phase * 0.8 + leg) * 4;
    fillBox(ctx, { x: lx - 3 + sway, y: y + 4, width: 6, height: 22 }, color, 3);
    fillCircle(ctx, { x: lx + sway, y: y + 26, radius: 3.5 }, color);
  }
  fillCircle(ctx, { x, y: y - 6, radius: 26 }, color);
  fillBox(ctx, { x: x - 26, y: y - 6, width: 52, height: 14 }, color, 6);
  if (!flash) {
    fillCircle(ctx, { x: x - 12, y: y - 20, radius: 4 }, SPOT);
    fillCircle(ctx, { x: x + 10, y: y - 24, radius: 3 }, SPOT);
    fillCircle(ctx, { x: x + 16, y: y - 12, radius: 2.5 }, SPOT);
  }
  const look = boss.dir * 1.5;
  fillCircle(ctx, { x: x - 9, y: y - 2, radius: 6 }, EYE_WHITE);
  fillCircle(ctx, { x: x + 9, y: y - 2, radius: 6 }, EYE_WHITE);
  fillCircle(ctx, { x: x - 9 + look, y: y - 1, radius: 3 }, EYE);
  fillCircle(ctx, { x: x + 9 + look, y: y - 1, radius: 3 }, EYE);
}
