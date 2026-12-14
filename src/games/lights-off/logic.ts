// 불 끄기 규칙 (화면과 무관한 순수 함수)
// 판은 size x size 칸이고, 칸 번호는 왼쪽 위부터 줄 단위로 0, 1, 2, ...

// 칸마다 불이 켜져 있으면 true
export type Lights = readonly boolean[];

export type BoardState = {
  size: number;
  lights: Lights;
  // 누른 횟수 (같은 칸을 다시 눌러도 1회씩 센다)
  moves: number;
  // 마지막으로 누른 칸 (클리어 물결 효과의 중심). 아직 안 눌렀으면 null.
  lastPressed: number | null;
};

// 누른 칸과 상하좌우 칸 번호 (판 밖은 뺀다)
export function getAffectedCells(size: number, index: number): number[] {
  const row = Math.floor(index / size);
  const col = index % size;
  const cells = [index];
  if (row > 0) cells.push(index - size);
  if (row < size - 1) cells.push(index + size);
  if (col > 0) cells.push(index - 1);
  if (col < size - 1) cells.push(index + 1);
  return cells;
}

// 한 칸을 눌렀을 때의 불 상태 (누른 칸과 상하좌우가 반전)
export function toggleLights(lights: Lights, size: number, index: number): boolean[] {
  const next = [...lights];
  for (const cell of getAffectedCells(size, index)) next[cell] = !next[cell];
  return next;
}

export function countLightsOn(lights: Lights): number {
  return lights.filter(Boolean).length;
}

export function isSolved(lights: Lights): boolean {
  return lights.every((on) => !on);
}

export function createBoardState(size: number, lights: Lights): BoardState {
  return { size, lights, moves: 0, lastPressed: null };
}

// 칸 하나를 누른다. 이미 다 꺼졌거나 판 밖이면 null.
export function pressCell(state: BoardState, index: number): BoardState | null {
  if (index < 0 || index >= state.lights.length || isSolved(state.lights)) return null;
  return {
    ...state,
    lights: toggleLights(state.lights, state.size, index),
    moves: state.moves + 1,
    lastPressed: index,
  };
}
