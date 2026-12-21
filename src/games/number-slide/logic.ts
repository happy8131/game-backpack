// 숫자 밀기 규칙 (2026-12-21, 19-1): size×size 판에 1~(size²-1) 조각과 빈칸(0) 하나.
// 빈칸과 같은 줄(가로·세로)의 조각을 누르면 그 조각과 빈칸 사이 조각이 한꺼번에 빈칸 쪽으로 한 칸씩 밀린다.
// 민 횟수는 움직인 조각 수로 센다 (한꺼번에 세 개를 밀면 3회)

export type BoardState = {
  size: number;
  // 칸 순서(왼쪽 위부터)대로 조각 번호, 0은 빈칸
  tiles: number[];
  moves: number;
};

export function createSolvedTiles(size: number): number[] {
  const tiles = Array.from({ length: size * size }, (_, index) => index + 1);
  tiles[tiles.length - 1] = 0;
  return tiles;
}

export function createBoardState(size: number, tiles: number[]): BoardState {
  return { size, tiles: [...tiles], moves: 0 };
}

export function isSolved(tiles: readonly number[]): boolean {
  for (let index = 0; index < tiles.length - 1; index++) if (tiles[index] !== index + 1) return false;
  return tiles[tiles.length - 1] === 0;
}

// 제자리에 있는 조각 수 (빈칸 빼고)
export function countPlaced(tiles: readonly number[]): number {
  let count = 0;
  for (let index = 0; index < tiles.length; index++) if (tiles[index] === index + 1) count += 1;
  return count;
}

// index 칸을 누르면: 빈칸과 같은 줄이면 사이 조각을 밀고 새 판을, 아니면 null
export function pressTile(board: BoardState, index: number): BoardState | null {
  const { size, tiles } = board;
  const blank = tiles.indexOf(0);
  if (index === blank) return null;
  const row = Math.floor(index / size);
  const col = index % size;
  const blankRow = Math.floor(blank / size);
  const blankCol = blank % size;
  let step: number;
  if (row === blankRow) step = col < blankCol ? -1 : 1;
  else if (col === blankCol) step = row < blankRow ? -size : size;
  else return null;
  const next = [...tiles];
  let hole = blank;
  let count = 0;
  // 빈칸에서 누른 칸 쪽으로 한 칸씩: 옆 조각을 빈칸으로 옮긴다
  while (hole !== index) {
    next[hole] = next[hole + step];
    hole += step;
    count += 1;
  }
  next[index] = 0;
  return { size, tiles: next, moves: board.moves + count };
}
