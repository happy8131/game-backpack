import { getEmptyCells, LINES, type Board, type Player } from './logic';

const CENTER = 4;
const CORNERS = [0, 2, 6, 8];

// 놓으면 바로 한 줄이 완성되는 칸을 찾는다
function findWinningCell(board: Board, player: Player): number | null {
  for (const line of LINES) {
    const cells = line.map((index) => board[index]);
    const mine = cells.filter((cell) => cell === player).length;
    const emptyIndex = line.find((index) => board[index] === null);
    if (mine === 2 && emptyIndex !== undefined) {
      return emptyIndex;
    }
  }
  return null;
}

function pickRandom(cells: number[], random: () => number): number {
  return cells[Math.floor(random() * cells.length)];
}

/**
 * AI가 둘 칸을 고른다. 이길 수 있으면 이기고, 막아야 하면 막고,
 * 그 외에는 가운데 > 모서리 > 나머지 순으로 둔다.
 * 항상 최선의 수를 두지는 않아서 사람이 이길 여지가 있다.
 * 둘 곳이 없으면 null.
 */
export function chooseAiMove(
  board: Board,
  ai: Player,
  random: () => number = Math.random
): number | null {
  const empty = getEmptyCells(board);
  if (empty.length === 0) {
    return null;
  }

  const opponent: Player = ai === 'X' ? 'O' : 'X';
  const win = findWinningCell(board, ai);
  if (win !== null) return win;

  const block = findWinningCell(board, opponent);
  if (block !== null) return block;

  if (board[CENTER] === null) return CENTER;

  const freeCorners = CORNERS.filter((index) => board[index] === null);
  if (freeCorners.length > 0) return pickRandom(freeCorners, random);

  return pickRandom(empty, random);
}
