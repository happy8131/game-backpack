import type { StageDefinition } from '../stages';
import type { ObstacleKind } from './physics';

// 게임 id (catalog.ts와 같음). 진행 기록 저장 키로 쓴다.
export const RUNNER_GAME_ID = 'runner';

export type RunnerConfig = {
  // 달리는 속도 (초당 세계 단위)
  speed: number;
  // 결승선까지 걸리는 시간(초). 코스 길이 = speed × seconds
  seconds: number;
  // 이 코스에 나오는 장애물 종류
  kinds: readonly ObstacleKind[];
  // 장애물 사이 간격(초). 이 범위에서 무작위로 고른다.
  gap: { min: number; max: number };
};

// 별 기준 (2026-12-15 결정): 하트 3개, 부딪힌 횟수가 적을수록 좋음. 0회 ⭐⭐⭐, 1회 ⭐⭐, 2회 ⭐, 3회는 실패
const HEART_STARS = { threeStars: 0, twoStars: 1 };

// 코스 8개: 뒤로 갈수록 빠르고 길고, 장애물 종류가 늘고 간격이 좁아진다. 앞 코스를 깨야 다음이 열린다.
// 장애물 배치는 스테이지 id를 시드로 만들어 같은 코스는 늘 같다.
// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다.
export const RUNNER_STAGES: readonly StageDefinition<RunnerConfig>[] = [
  { id: 'course-1', config: { speed: 230, seconds: 20, kinds: ['crate'], gap: { min: 1.3, max: 2.0 } }, stars: HEART_STARS },
  { id: 'course-2', config: { speed: 245, seconds: 22, kinds: ['crate', 'wide'], gap: { min: 1.2, max: 1.9 } }, stars: HEART_STARS },
  { id: 'course-3', config: { speed: 255, seconds: 24, kinds: ['crate', 'tall'], gap: { min: 1.2, max: 1.8 } }, stars: HEART_STARS },
  { id: 'course-4', config: { speed: 265, seconds: 26, kinds: ['crate', 'wide', 'tall'], gap: { min: 1.1, max: 1.7 } }, stars: HEART_STARS },
  { id: 'course-5', config: { speed: 280, seconds: 28, kinds: ['crate', 'wide', 'tall'], gap: { min: 1.05, max: 1.6 } }, stars: HEART_STARS },
  { id: 'course-6', config: { speed: 295, seconds: 30, kinds: ['crate', 'wide', 'tall'], gap: { min: 1.0, max: 1.5 } }, stars: HEART_STARS },
  { id: 'course-7', config: { speed: 310, seconds: 32, kinds: ['crate', 'wide', 'tall'], gap: { min: 0.95, max: 1.4 } }, stars: HEART_STARS },
  { id: 'course-8', config: { speed: 330, seconds: 35, kinds: ['crate', 'wide', 'tall'], gap: { min: 0.9, max: 1.3 } }, stars: HEART_STARS },
];

export function findRunnerStage(stageId: string): StageDefinition<RunnerConfig> {
  return RUNNER_STAGES.find((stage) => stage.id === stageId) ?? RUNNER_STAGES[0];
}
