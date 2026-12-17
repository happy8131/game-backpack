import { fillBox, fillCircle, fillPolygon, type DrawContext } from '../action/drawing';
import { PUFFER_PUFFED_RADIUS, PUFFER_RADIUS } from './physics';

// 새 적 그리기 (worklet): 복어, 돌진 물고기, 갈매기. (cx, cy)는 몸 가운데, s는 크기 비율, dir은 바라보는 쪽
const EYE_WHITE = '#ffffff';
const EYE = '#1f1a17';

// 복어: 노란 둥근 몸, 부풀면 커지고 가시가 돋는다
export function drawPuffer(
  ctx: DrawContext,
  cx: number,
  cy: number,
  s: number,
  angry: boolean,
  phase: number,
  puffed: boolean,
  dir: number
): void {
  'worklet';
  const radius = (puffed ? PUFFER_PUFFED_RADIUS : PUFFER_RADIUS) * s;
  const body = angry ? '#e67e22' : '#f6c945';
  if (puffed) {
    for (let index = 0; index < 10; index += 1) {
      const angle = (index / 10) * Math.PI * 2 + phase * 0.2;
      fillPolygon(
        ctx,
        [
          [cx + Math.cos(angle - 0.15) * radius, cy + Math.sin(angle - 0.15) * radius],
          [cx + Math.cos(angle) * (radius + 5 * s), cy + Math.sin(angle) * (radius + 5 * s)],
          [cx + Math.cos(angle + 0.15) * radius, cy + Math.sin(angle + 0.15) * radius],
        ],
        '#b8862b'
      );
    }
  }
  // 꼬리 (뒤쪽)
  fillPolygon(
    ctx,
    [
      [cx - dir * radius * 0.8, cy],
      [cx - dir * (radius + 7 * s), cy - 5 * s],
      [cx - dir * (radius + 7 * s), cy + 5 * s],
    ],
    body
  );
  fillCircle(ctx, { x: cx, y: cy, radius }, body);
  fillCircle(ctx, { x: cx, y: cy + radius * 0.35, radius: radius * 0.6 }, '#fff3c4');
  fillCircle(ctx, { x: cx + dir * radius * 0.4, y: cy - radius * 0.25, radius: 3 * s }, EYE_WHITE);
  fillCircle(ctx, { x: cx + dir * radius * 0.45, y: cy - radius * 0.25, radius: 1.5 * s }, EYE);
}

// 돌진 물고기: 길쭉한 파란 몸, 뾰족한 주둥이. 돌진 직전에는 떤다 (shiver에 흔들림 값)
export function drawDart(
  ctx: DrawContext,
  cx: number,
  cy: number,
  s: number,
  angry: boolean,
  shiver: number,
  dir: number
): void {
  'worklet';
  const x = cx + (shiver !== 0 ? Math.sin(shiver * 9) * 1.5 : 0);
  const body = angry ? '#d63a5c' : '#3fa7d6';
  fillPolygon(
    ctx,
    [
      [x - dir * 9 * s, cy],
      [x - dir * 16 * s, cy - 6 * s],
      [x - dir * 16 * s, cy + 6 * s],
    ],
    body
  );
  fillBox(ctx, { x: x - 10 * s, y: cy - 5 * s, width: 20 * s, height: 10 * s }, body, 5 * s);
  fillPolygon(
    ctx,
    [
      [x + dir * 9 * s, cy - 3 * s],
      [x + dir * 16 * s, cy],
      [x + dir * 9 * s, cy + 3 * s],
    ],
    '#1f5f80'
  );
  fillBox(ctx, { x: x - 6 * s, y: cy + 1 * s, width: 12 * s, height: 3 * s }, '#d7f0ff', 1.5 * s);
  fillCircle(ctx, { x: x + dir * 5 * s, y: cy - 1.5 * s, radius: 2.2 * s }, EYE_WHITE);
  fillCircle(ctx, { x: x + dir * 5.5 * s, y: cy - 1.5 * s, radius: 1.1 * s }, EYE);
}

// 갈매기: 흰 몸, 펄럭이는 회색 날개, 노란 부리
export function drawGull(ctx: DrawContext, cx: number, cy: number, s: number, angry: boolean, phase: number, dir: number): void {
  'worklet';
  const flap = Math.sin(phase) * 6 * s;
  const wing = angry ? '#5b6370' : '#a7b1bf';
  fillPolygon(
    ctx,
    [
      [cx - 2 * s, cy - 2 * s],
      [cx - 14 * s, cy - 6 * s - flap],
      [cx - 6 * s, cy + 1 * s],
    ],
    wing
  );
  fillPolygon(
    ctx,
    [
      [cx + 2 * s, cy - 2 * s],
      [cx + 14 * s, cy - 6 * s - flap],
      [cx + 6 * s, cy + 1 * s],
    ],
    wing
  );
  fillBox(ctx, { x: cx - 8 * s, y: cy - 3 * s, width: 16 * s, height: 8 * s }, '#f7f7f7', 4 * s);
  fillCircle(ctx, { x: cx + dir * 8 * s, y: cy - 3 * s, radius: 4 * s }, '#f7f7f7');
  fillPolygon(
    ctx,
    [
      [cx + dir * 11 * s, cy - 4 * s],
      [cx + dir * 16 * s, cy - 2 * s],
      [cx + dir * 11 * s, cy - 1 * s],
    ],
    '#f4b63f'
  );
  fillCircle(ctx, { x: cx + dir * 9 * s, y: cy - 4 * s, radius: 1.2 * s }, angry ? '#c92a2a' : EYE);
}
