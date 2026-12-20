import { fillBox, type DrawContext } from '../action/drawing';
import { POPUP_SECONDS } from './score-popups';
import type { RunnerWorld } from './world';

// 점수 숫자 그리기 (worklet): 글꼴 없이 3×5 칸 블록 숫자로 그린다 (아이폰·웹 모두 같은 모양).
// 진한 테두리 위에 노란 숫자, 처음에 톡 커졌다가 위로 떠오르며 사라진다

// 각 글자 5줄, 줄마다 3칸 (1이 칠함)
const GLYPHS: Record<string, readonly string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '+': ['000', '010', '111', '010', '000'],
};

const CELL = 3;
const GAP = 1;
const OUTLINE = 1.5;
const RISE = 34;

function drawText(ctx: DrawContext, text: string, cx: number, cy: number, cell: number, color: string, grow: number): void {
  'worklet';
  const width = text.length * (cell * 3 + GAP * cell) - GAP * cell;
  let x = cx - width / 2;
  const top = cy - (cell * 5) / 2;
  for (let i = 0; i < text.length; i++) {
    const glyph = GLYPHS[text[i]];
    if (glyph) {
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 3; col++) {
          if (glyph[row][col] !== '1') continue;
          fillBox(ctx, { x: x + col * cell - grow, y: top + row * cell - grow, width: cell + grow * 2, height: cell + grow * 2 }, color);
        }
      }
    }
    x += cell * 3 + GAP * cell;
  }
}

export function drawScorePopups(ctx: DrawContext, world: RunnerWorld): void {
  'worklet';
  for (const popup of world.popups) {
    const t = popup.age / POPUP_SECONDS;
    // 처음 0.1초 톡 커졌다가 제 크기, 마지막 3분의 1은 흐려짐
    const pop = popup.age < 0.1 ? 1 + (0.1 - popup.age) * 4 : 1;
    const alpha = t > 0.66 ? Math.max(0, (1 - t) / 0.34) : 1;
    const x = popup.x - world.scroll;
    const y = popup.y - RISE * Math.sqrt(t);
    const text = '+' + popup.value;
    const cell = CELL * pop;
    // 붓 색을 바꿀 때 투명도도 바뀌므로 색에 투명도를 넣는다
    drawText(ctx, text, x, y, cell, `rgba(90, 45, 12, ${alpha})`, OUTLINE);
    drawText(ctx, text, x, y, cell, `rgba(255, 225, 77, ${alpha})`, 0);
  }
}
