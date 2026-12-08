// 틱택토 규칙 (화면과 분리된 순수 함수)

export type Player = 'X' | 'O';
export type Cell = Player | null;
// 0~8 칸, 왼쪽 위부터 오른쪽으로
export type Board = Cell[];

export type GameStatus =
  | { kind: 'playing'; next: Player }
  | { kind: 'win'; winner: Player; line: readonly number[] }
  | { kind: 'draw' };

export const BOARD_SIZE = 9;

// 한 줄을 이루는 칸 조합: 가로 3, 세로 3, 대각선 2
export const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard(): Board {
  return Array<Cell>(BOARD_SIZE).fill(null);
}

// X가 먼저 두므로, 놓인 수가 같으면 X 차례
export function getNextPlayer(board: Board): Player {
  const xCount = board.filter((cell) => cell === 'X').length;
  const oCount = board.filter((cell) => cell === 'O').length;
  return xCount === oCount ? 'X' : 'O';
}

export function getGameStatus(board: Board): GameStatus {
  for (const line of LINES) {
    const [a, b, c] = line;
    const first = board[a];
    if (first && first === board[b] && first === board[c]) {
      return { kind: 'win', winner: first, line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { kind: 'draw' };
  }
  return { kind: 'playing', next: getNextPlayer(board) };
}

// 빈 칸이고 게임이 진행 중일 때만 수를 둔다. 둘 수 없으면 원래 보드를 그대로 돌려준다.
export function playMove(board: Board, index: number): Board {
  const status = getGameStatus(board);
  if (status.kind !== 'playing' || board[index] !== null) {
    return board;
  }
  const next = [...board];
  next[index] = status.next;
  return next;
}

export function getEmptyCells(board: Board): number[] {
  return board.flatMap((cell, index) => (cell === null ? [index] : []));
}
