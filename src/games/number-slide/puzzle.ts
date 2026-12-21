import { createSeededRandom } from '../seeded-random';
import { createSolvedTiles } from './logic';

// 조각마다 제자리까지 떨어진 칸 수(가로 + 세로)의 합. 클수록 어렵다 (2026-12-21 난이도 기준)
export function totalDistance(tiles: readonly number[], size: number): number {
  let sum = 0;
  tiles.forEach((value, index) => {
    if (value === 0) return;
    const goal = value - 1;
    sum += Math.abs(Math.floor(goal / size) - Math.floor(index / size)) + Math.abs((goal % size) - (index % size));
  });
  return sum;
}

// 맞춘 판에서 빈칸을 무작위로 옮겨 섞다가, 거리 합이 처음으로 distance가 되면 멈춘다
// (빈칸이 한 칸 옮길 때마다 거리 합은 1씩 늘거나 준다. 바로 되돌아가는 방향은 빼고).
// 맞춘 판에서 거꾸로 섞었으니 늘 풀 수 있다. 섞은 횟수가 아니라 실제 거리로 맞춰서 스테이지마다 고르게 어려워진다
export function createPuzzle(size: number, distance: number, seed: number): number[] {
  const random = createSeededRandom(seed);
  const tiles = createSolvedTiles(size);
  let blank = tiles.length - 1;
  let previous = -1;
  let current = 0;
  while (current !== distance) {
    const row = Math.floor(blank / size);
    const col = blank % size;
    const options: number[] = [];
    if (row > 0) options.push(blank - size);
    if (row < size - 1) options.push(blank + size);
    if (col > 0) options.push(blank - 1);
    if (col < size - 1) options.push(blank + 1);
    const choices = options.filter((option) => option !== previous);
    const target = choices[Math.floor(random() * choices.length)];
    tiles[blank] = tiles[target];
    tiles[target] = 0;
    previous = blank;
    blank = target;
    current = totalDistance(tiles, size);
  }
  return tiles;
}
