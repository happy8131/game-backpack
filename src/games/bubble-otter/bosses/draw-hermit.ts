import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../../action/drawing';
import type { Boss } from '../boss';
import { BOSS_SIZES } from '../physics';

// 대왕 소라게 그리기 (worklet): 등에 솟은 소라 껍데기, 빨간 몸, 큰 집게, 눈 줄기
const { width: WIDTH, height: HEIGHT } = BOSS_SIZES.hermit;
const SHELL = '#f2c48d';
const SHELL_DARK = '#c98b4f';
const SHELL_STRIPE = '#e3a96b';
const BODY = '#ef6f4f';
const BODY_ANGRY = '#c92a2a';
const LEG = '#a8432c';
const FLASH = '#ffffff';
const EYE_WHITE = '#ffffff';
const EYE = '#1f1a17';

export function drawHermit(ctx: DrawContext, boss: Boss, flash: boolean, angry: boolean, shake: number): void {
  'worklet';
  const body = flash ? FLASH : angry ? BODY_ANGRY : BODY;
  const x = boss.x + shake;
  const left = x - WIDTH / 2;
  const top = boss.y - HEIGHT;
  const face = boss.dir;
  // 다리
  const step = Math.sin(boss.phase) * 3;
  for (let leg = 0; leg < 4; leg += 1) {
    const lx = left + 10 + leg * 13;
    fillBox(ctx, { x: lx, y: boss.y - 10 + (leg % 2 === 0 ? step : -step), width: 4, height: 10 }, flash ? FLASH : LEG, 2);
  }
  // 소라 껍데기 (뒤쪽, 위로 솟은 나선)
  const shellX = x - face * 8;
  fillCircle(ctx, { x: shellX, y: top + 22, radius: 22 }, flash ? FLASH : SHELL);
  fillCircle(ctx, { x: shellX, y: top + 22, radius: 14 }, flash ? FLASH : SHELL_STRIPE);
  fillCircle(ctx, { x: shellX, y: top + 22, radius: 7 }, flash ? FLASH : SHELL_DARK);
  fillPolygon(
    ctx,
    [
      [shellX - 10, top + 6],
      [shellX - face * 4, top - 6],
      [shellX + 10, top + 6],
    ],
    flash ? FLASH : SHELL_DARK
  );
  // 몸과 큰 집게 (앞쪽)
  fillBox(ctx, { x: x + face * 6 - 14, y: top + 24, width: 28, height: 18 }, body, 8);
  fillCircle(ctx, { x: x + face * 26, y: top + 30, radius: 9 }, body);
  fillPolygon(
    ctx,
    [
      [x + face * 30, top + 20],
      [x + face * 36, top + 26],
      [x + face * 28, top + 28],
    ],
    flash ? FLASH : LEG
  );
  // 눈 (줄기 위)
  const eyeX = x + face * 12;
  fillBox(ctx, { x: eyeX - 6, y: top + 12, width: 2, height: 12 }, flash ? FLASH : LEG);
  fillBox(ctx, { x: eyeX + 4, y: top + 12, width: 2, height: 12 }, flash ? FLASH : LEG);
  fillCircle(ctx, { x: eyeX - 5, y: top + 12, radius: 4 }, EYE_WHITE);
  fillCircle(ctx, { x: eyeX + 5, y: top + 12, radius: 4 }, EYE_WHITE);
  fillCircle(ctx, { x: eyeX - 5 + face, y: top + 12, radius: 2 }, EYE);
  fillCircle(ctx, { x: eyeX + 5 + face, y: top + 12, radius: 2 }, EYE);
}
