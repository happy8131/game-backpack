import { hashSeed } from '../seeded-random';
import type { StageDefinition, StarThresholds } from '../stages';
import { createPuzzle } from './puzzle';

// 게임 id (catalog.ts와 같음). 진행 기록 저장 키로 쓴다.
export const NUMBER_SLIDE_GAME_ID = 'number-slide';

export type NumberSlideConfig = {
  // 판 크기 (size × size)
  size: number;
  // 조각마다 제자리까지 떨어진 칸 수의 합 (클수록 어려움, 2026-12-21: 스테이지마다 늘어나게)
  distance: number;
  // 같은 거리의 섞기 후보 중 몇 번째인지 (0 = 기본). 3×3은 가장 짧은 풀이 수가 고르게 늘도록 골라 둠
  variant: number;
  // 별 기준이 되는 어려움: 3×3은 컴퓨터로 구한 가장 짧은 풀이 수, 큰 판은 거리 합
  par: number;
};

// 별 3개 기준 = 거리 합 × 판 크기별 배수. 큰 판은 한 줄씩 맞추느라 돌아가는 수가 많아 넉넉히. 별 2개는 그 2배
const STAR_FACTOR: Record<number, number> = { 3: 2, 4: 3, 5: 4 };

function starsFor(size: number, par: number): StarThresholds {
  const threeStars = par * (STAR_FACTOR[size] ?? 4);
  return { threeStars, twoStars: threeStars * 2 };
}

type StageRow = { distance: number; variant?: number; par?: number };

function stagesFor(size: number, rows: readonly StageRow[]): StageDefinition<NumberSlideConfig>[] {
  return rows.map(({ distance, variant = 0, par = distance }, index) => ({
    id: `${size}x${size}-${index + 1}`,
    config: { size, distance, variant, par },
    stars: starsFor(size, par),
  }));
}

function byDistance(distances: readonly number[]): StageRow[] {
  return distances.map((distance) => ({ distance }));
}

// 스테이지 12개: 3×3 4개 → 4×4 4개 → 5×5 4개, 거리 합이 스테이지마다 늘어난다. 같은 스테이지는 늘 같은 배치 (스테이지 id가 시드).
// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다
export const NUMBER_SLIDE_STAGES: readonly StageDefinition<NumberSlideConfig>[] = [
  // 3×3: 가장 짧은 풀이 6 → 10 → 14 → 20수 (후보를 컴퓨터로 풀어 보고 고름)
  ...stagesFor(3, [
    { distance: 6, par: 6 },
    { distance: 8, variant: 10, par: 10 },
    { distance: 10, variant: 3, par: 14 },
    { distance: 12, variant: 9, par: 20 },
  ]),
  ...stagesFor(4, byDistance([18, 22, 26, 30])),
  // 5×5: 11·12스테이지는 상위 10%만 풀 정도로 (2026-12-21 사용자 결정). 완전히 섞은 5×5의 거리 합은 중간 76, 상위 10% 86
  ...stagesFor(5, byDistance([32, 44, 70, 86])),
];

export function createStageTiles(stage: StageDefinition<NumberSlideConfig>): number[] {
  const { size, distance, variant } = stage.config;
  const seedText = `number-slide-${stage.id}${variant > 0 ? `-${variant}` : ''}`;
  return createPuzzle(size, distance, hashSeed(seedText));
}
