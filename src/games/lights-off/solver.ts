import { getAffectedCells, type Lights } from './logic';

// 불 끄기 최소 횟수 계산.
// 같은 칸을 두 번 누르면 원래대로 돌아오고 누르는 순서는 상관없으므로,
// "어느 칸을 한 번씩 누를지"를 0/1로 두는 연립방정식(2로 나눈 나머지 계산)을 풀면 된다.
// 판 크기에 따라 답이 여러 개일 수 있어서(4x4, 5x5 등) 그중 누르는 칸이 가장 적은 답을 고른다.

// 답이 여러 개일 때 모두 따져 볼 자유 칸 수의 상한 (2^16 = 65,536가지)
const MAX_FREE_CELLS = 16;

type Row = Uint8Array;

/**
 * 판을 모두 끄는 최소 누름 횟수와 누를 칸. 풀 수 없는 판이면 null.
 * 6x6 이하에서는 바로 계산된다.
 */
export function solveMinimum(size: number, lights: Lights): { moves: number; presses: number[] } | null {
  const cellCount = size * size;
  // 각 줄: [칸 i에 영향을 주는 누름 칸들 | 칸 i의 불 상태]
  const rows: Row[] = Array.from({ length: cellCount }, (_, cell) => {
    const row = new Uint8Array(cellCount + 1);
    for (const affected of getAffectedCells(size, cell)) row[affected] = 1;
    row[cellCount] = lights[cell] ? 1 : 0;
    return row;
  });

  // 가우스 소거 (더하기 = XOR)
  const pivotColumns: number[] = [];
  let pivotRow = 0;
  for (let col = 0; col < cellCount && pivotRow < cellCount; col++) {
    const found = rows.findIndex((row, index) => index >= pivotRow && row[col] === 1);
    if (found === -1) continue;
    [rows[pivotRow], rows[found]] = [rows[found], rows[pivotRow]];
    for (let r = 0; r < cellCount; r++) {
      if (r !== pivotRow && rows[r][col] === 1) {
        for (let c = col; c <= cellCount; c++) rows[r][c] ^= rows[pivotRow][c];
      }
    }
    pivotColumns.push(col);
    pivotRow++;
  }

  // 0 = 1 꼴의 줄이 남으면 풀 수 없는 판
  for (let r = pivotRow; r < cellCount; r++) {
    if (rows[r][cellCount] === 1) return null;
  }

  const pivotSet = new Set(pivotColumns);
  const freeColumns = Array.from({ length: cellCount }, (_, col) => col).filter((col) => !pivotSet.has(col));
  if (freeColumns.length > MAX_FREE_CELLS) {
    throw new Error(`자유 칸이 너무 많습니다: ${freeColumns.length}개`);
  }

  // 자유 칸을 누를지 말지 모든 경우를 따져 가장 적게 누르는 답을 고른다
  let best: number[] | null = null;
  for (let mask = 0; mask < 1 << freeColumns.length; mask++) {
    const solution = new Uint8Array(cellCount);
    freeColumns.forEach((col, bit) => {
      solution[col] = (mask >> bit) & 1;
    });
    pivotColumns.forEach((col, r) => {
      let value = rows[r][cellCount];
      for (const free of freeColumns) value ^= rows[r][free] & solution[free];
      solution[col] = value;
    });
    const presses = Array.from(solution.keys()).filter((cell) => solution[cell] === 1);
    if (!best || presses.length < best.length) best = presses;
  }
  return best && { moves: best.length, presses: best };
}
