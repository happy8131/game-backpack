import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../../action/drawing';
import type { Boss } from '../boss';
import { BOSS_SIZES } from '../physics';

// 폭풍 고래 그리기 (worklet): 크고 둥근 몸, 흰 배, 꼬리지느러미, 머리 위 물줄기
const { width: WIDTH, height: HEIGHT } = BOSS_SIZES.whale;
const BODY = '#47607a';
const BODY_ANGRY = '#2d3f56';
const BELLY = '#d8e4ee';
const FLASH = '#ffffff';
const EYE_WHITE = '#ffffff';
const EYE = '#11161c';
const SPOUT = 'rgba(200, 230, 255, 0.8)';

export function drawWhale(ctx: DrawContext, boss: Boss, flash: boolean, angry: boolean, shake: number): void {
  'worklet';
  const x = boss.x + shake;
  const y = boss.y;
  const face = boss.dir;
  const color = flash ? FLASH : angry ? BODY_ANGRY : BODY;
  const half = WIDTH / 2;
  // 꼬리지느러미 (뒤쪽)
  const tailX = x - face * (half - 4);
  const flap = Math.sin(boss.phase * 0.7) * 6;
  fillPolygon(
    ctx,
    [
      [tailX, y],
      [tailX - face * 22, y - 16 + flap],
      [tailX - face * 14, y],
      [tailX - face * 22, y + 14 + flap],
    ],
    color
  );
  // 몸
  fillBox(ctx, { x: x - half + 8, y: y - HEIGHT / 2, width: WIDTH - 16, height: HEIGHT }, color, HEIGHT / 2);
  if (!flash) fillBox(ctx, { x: x - half + 18, y: y + 6, width: WIDTH - 36, height: HEIGHT / 2 - 8 }, BELLY, 12);
  // 눈과 입
  const eyeX = x + face * (half - 26);
  fillCircle(ctx, { x: eyeX, y: y - 8, radius: 6 }, EYE_WHITE);
  fillCircle(ctx, { x: eyeX + face * 1.5, y: y - 8, radius: 3 }, angry ? '#c92a2a' : EYE);
  fillBox(ctx, { x: x + face * (half - 30) - 10, y: y + 4, width: 20, height: 2.5 }, EYE, 1);
  // 머리 위 물줄기
  const spoutX = x + face * 8;
  const puff = 4 + Math.abs(Math.sin(boss.phase * 0.5)) * 6;
  fillBox(ctx, { x: spoutX - 2, y: y - HEIGHT / 2 - 14, width: 4, height: 14 }, SPOUT, 2);
  fillCircle(ctx, { x: spoutX - 6, y: y - HEIGHT / 2 - 16, radius: puff * 0.6 }, SPOUT);
  fillCircle(ctx, { x: spoutX + 6, y: y - HEIGHT / 2 - 16, radius: puff * 0.6 }, SPOUT);
}
