import type { StageSession } from './stage-session';
import { getStartStage, type StageDefinition } from './stages';
import type { StageResults } from './stage-progress';

// 처음 열 때 시작할 스테이지: 아직 못 깬 첫 스테이지.
// 다만 그 스테이지가 지금 등급으로 막혀 있으면(무료 맛보기로 1스테이지를 이미 깬 경우) 1스테이지부터
export function getSessionStartStage<T extends StageDefinition<unknown, unknown>>(
  stages: readonly T[],
  results: StageResults,
  session: StageSession
): T {
  const startId = getStartStage(stages, results).id;
  const index = stages.findIndex((stage) => stage.id === startId);
  return session.canPlayStage(index) ? stages[index] : stages[0];
}
