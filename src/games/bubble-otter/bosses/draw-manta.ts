import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../../action/drawing';
import type { Boss } from '../boss';
import { BOSS_SIZES } from '../physics';

// 대왕 가오리 그리기 (worklet): 넓게 펄럭이는 날개, 긴 꼬리, 배 쪽 밝은 무늬
const { width: WIDTH, height: HEIGHT } = BOSS_SIZES.manta;
const BODY = '#3d5a80';
const BODY_ANGRY = '#2a3d66';
const BELLY = '#9fb8d6';
const FLASH = '#ffffff';
const EYE = '#f5f5f5';

export function drawManta(ctx: DrawContext, boss: Boss, flash: boolean, angry: boolean, shake: number): void {
  'worklet';
  const x = boss.x + shake;
  const y = boss.y;
  const color = flash ? FLASH : angry ? BODY_ANGRY : BODY;
  const flap = Math.sin(boss.phase * 0.9) * 7;
  const half = WIDTH / 2;
  // 꼬리 (가는 쪽 반대로)
  const tailDir = -boss.dir;
  fillPolygon(
    ctx,
    [
      [x + tailDir * 10, y - 2],
      [x + tailDir * (half + 16), y + 3],
      [x + tailDir * 10, y + 4],
    ],
    color
  );
  // 날개
  fillPolygon(
    ctx,
    [
      [x - half, y - flap],
      [x - 6, y - HEIGHT / 2],
      [x + 6, y - HEIGHT / 2],
      [x + half, y - flap],
      [x + 8, y + HEIGHT / 2],
      [x - 8, y + HEIGHT / 2],
    ],
    color
  );
  if (!flash) fillBox(ctx, { x: x - 12, y: y - 2, width: 24, height: 12 }, BELLY, 6);
  // 머리 뿔과 눈
  fillCircle(ctx, { x: x + boss.dir * 10, y: y - 10, radius: 3 }, EYE);
  fillCircle(ctx, { x: x + boss.dir * 2, y: y - 12, radius: 3 }, EYE);
}
