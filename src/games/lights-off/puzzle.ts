import { createSeededRandom, type RandomSource } from '../seeded-random';
import { toggleLights, type Lights } from './logic';
import { solveMinimum } from './solver';

// 불 끄기 문제 만들기: 다 꺼진 판에서 칸 몇 개를 거꾸로 눌러 둔다.
// 누른 칸을 다시 누르면 다 꺼지므로 항상 풀 수 있는 문제만 나온다.

export type Puzzle = {
  size: number;
  // 처음 켜진 불
  lights: Lights;
  // 모두 끄는 최소 누름 횟수 (별 3개 기준)
  minMoves: number;
};

// 원하는 최소 횟수가 나올 때까지 시드를 바꿔 다시 만드는 상한
const MAX_TRIES = 500;

// 서로 다른 칸 count개를 무작위로 고른다
function pickCells(cellCount: number, count: number, random: RandomSource): number[] {
  const cells = Array.from({ length: cellCount }, (_, index) => index);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  return cells.slice(0, count);
}

// 다 꺼진 판에서 주어진 칸들을 누른 결과
export function lightsFromPresses(size: number, presses: readonly number[]): Lights {
  return presses.reduce<Lights>(
    (lights, index) => toggleLights(lights, size, index),
    Array.from({ length: size * size }, () => false)
  );
}

/**
 * 시드로 문제를 만든다. 같은 시드면 늘 같은 문제가 나온다.
 * 거꾸로 누른 칸 수(presses)가 곧 최소 횟수가 되는 문제만 고른다
 * (4x4, 5x5처럼 더 짧은 풀이가 생기는 판도 있어서, 그런 문제는 건너뛴다).
 */
export function createPuzzle(size: number, presses: number, seed: number): Puzzle {
  const random = createSeededRandom(seed);
  for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
    const lights = lightsFromPresses(size, pickCells(size * size, presses, random));
    const solution = solveMinimum(size, lights);
    if (solution && solution.moves === presses) return { size, lights, minMoves: presses };
  }
  throw new Error(`${size}x${size} 판에서 최소 ${presses}회 문제를 만들지 못했습니다`);
}
