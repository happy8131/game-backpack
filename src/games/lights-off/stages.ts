import { hashSeed } from '../seeded-random';
import type { StageDefinition, StarThresholds } from '../stages';
import { createPuzzle, type Puzzle } from './puzzle';

// 게임 id (catalog.ts와 같음). 진행 기록 저장 키로 쓴다.
export const LIGHTS_OFF_GAME_ID = 'lights-off';

export type LightsOffConfig = {
  // 판 크기 (size x size)
  size: number;
  // 다 꺼진 판에서 거꾸로 누를 칸 수 = 모두 끄는 최소 횟수
  presses: number;
};

// 별 기준: 최소 횟수 그대로면 별 3개, 최소 횟수의 1.5배(적어도 +2회) 안이면 별 2개
function starsFor(minMoves: number): StarThresholds {
  return { threeStars: minMoves, twoStars: minMoves + Math.max(2, Math.ceil(minMoves / 2)) };
}

// 판 크기별로 최소 횟수를 점점 늘린 스테이지를 만든다. id는 "<크기>-<순번>" (예: 4x4-3).
function stagesFor(size: number, pressCounts: readonly number[]): StageDefinition<LightsOffConfig>[] {
  return pressCounts.map((presses, index) => ({
    id: `${size}x${size}-${index + 1}`,
    config: { size, presses },
    stars: starsFor(presses),
  }));
}

// 스테이지 30개: 3x3 6개 → 4x4 8개 → 5x5 8개 → 6x6 8개. 앞 스테이지를 깨야 다음이 열린다.
// 문제는 스테이지 id를 시드로 만들어서 같은 스테이지는 늘 같은 배치다.
// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다 (만드는 방법을 바꾸면 같은 id라도 배치가 바뀌니 주의).
export const LIGHTS_OFF_STAGES: readonly StageDefinition<LightsOffConfig>[] = [
  ...stagesFor(3, [2, 3, 3, 4, 4, 5]),
  ...stagesFor(4, [3, 4, 4, 5, 5, 6, 6, 7]),
  ...stagesFor(5, [5, 6, 6, 7, 8, 9, 10, 11]),
  ...stagesFor(6, [6, 7, 8, 9, 10, 11, 12, 13]),
];

// 스테이지의 문제 (스테이지 id가 시드라 늘 같다)
export function createStagePuzzle(stage: StageDefinition<LightsOffConfig>): Puzzle {
  return createPuzzle(stage.config.size, stage.config.presses, hashSeed(stage.id));
}
