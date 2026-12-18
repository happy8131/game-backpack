import type { SkImage } from '@shopify/react-native-skia';

import { fillBox, fillCircle, type DrawContext } from '../action/drawing';
import { drawTileSprites } from './draw-sprites';
import type { LevelMap } from './levels';
import { COLUMNS, ROWS, TILE } from './physics';
import { TILE_PALETTES, type BubbleTheme, type TilePalette } from './themes';
import { isBlock } from './tiles';

// 블록 그리기 (worklet): 구간 색의 블록, 위가 빈 블록은 밝은 윗면을 얹는다
function drawBlock(ctx: DrawContext, map: LevelMap, palette: TilePalette, column: number, row: number): void {
  'worklet';
  const x = column * TILE;
  const y = row * TILE;
  fillBox(ctx, { x, y, width: TILE, height: TILE }, palette.block);
  fillBox(ctx, { x, y: y + TILE - 4, width: TILE, height: 4 }, palette.dark);
  // 알갱이 무늬 (칸마다 자리를 조금씩 다르게)
  const seed = (column * 7 + row * 13) % 5;
  fillCircle(ctx, { x: x + 6 + seed * 2, y: y + 12, radius: 1.6 }, palette.dot);
  fillCircle(ctx, { x: x + 17 - seed, y: y + 17, radius: 1.3 }, palette.dot);
  if (!isBlock(map, column, row - 1)) fillBox(ctx, { x, y, width: TILE, height: 5 }, palette.top);
}

// 블록 그림(윗면·속)이 있으면 그림으로, 없으면 도형으로
export function drawTiles(ctx: DrawContext, map: LevelMap, theme: BubbleTheme, top: SkImage | null, inner: SkImage | null): void {
  'worklet';
  if (top && inner) {
    drawTileSprites(ctx, map, top, inner);
    return;
  }
  const palette = TILE_PALETTES[theme];
  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      if (isBlock(map, column, row)) drawBlock(ctx, map, palette, column, row);
    }
  }
}
