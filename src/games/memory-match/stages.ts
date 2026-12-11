import type { StageDefinition } from '../stages';

// 게임 id (catalog.ts와 같음). 진행 기록 저장 키로 쓴다.
export const MEMORY_MATCH_GAME_ID = 'memory-match';

// 판 크기 (가로 칸 수 x 세로 줄 수). 칸 수는 짝수여야 한다.
export type MemoryMatchConfig = {
  columns: number;
  rows: number;
  // 제한 시간(초). 첫 카드를 뒤집을 때부터 줄어든다.
  timeLimitSeconds: number;
};

// 판 크기별 스테이지. 앞 스테이지를 깨야 다음이 열린다.
// 제한 시간: 2026-12-12 '빡빡하게'(짝 1개당 약 7초)에서 10초씩 줄인 뒤, 해 보니 어려워서 3스테이지부터 5초씩 늘림.
// 별 기준은 시도 횟수(두 장 뒤집기 1번 = 1회).
// 짝 n개를 기억을 잘 살려 풀면 약 1.6n회가 들어서, 그 근처를 별 3개로 잡았다.
// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다.
export const MEMORY_MATCH_STAGES: readonly StageDefinition<MemoryMatchConfig>[] = [
  { id: '4x3', config: { columns: 4, rows: 3, timeLimitSeconds: 30 }, stars: { threeStars: 10, twoStars: 15 } },
  { id: '4x4', config: { columns: 4, rows: 4, timeLimitSeconds: 45 }, stars: { threeStars: 13, twoStars: 20 } },
  { id: '5x4', config: { columns: 5, rows: 4, timeLimitSeconds: 65 }, stars: { threeStars: 16, twoStars: 24 } },
  { id: '6x4', config: { columns: 6, rows: 4, timeLimitSeconds: 80 }, stars: { threeStars: 20, twoStars: 29 } },
  { id: '6x5', config: { columns: 6, rows: 5, timeLimitSeconds: 100 }, stars: { threeStars: 24, twoStars: 36 } },
  { id: '6x6', config: { columns: 6, rows: 6, timeLimitSeconds: 120 }, stars: { threeStars: 29, twoStars: 44 } },
];

export function getPairCount({ columns, rows }: Pick<MemoryMatchConfig, 'columns' | 'rows'>): number {
  return (columns * rows) / 2;
}
