import { useSyncExternalStore } from 'react';

import { clearStageResults, loadStageResults, saveStageResults } from './stage-progress-storage';
import { isBetterResult, type StageResult } from './stages';

// 게임별 스테이지 최고 기록 (스테이지 id → 별 개수와 기록 값). 기록이 있으면 클리어한 스테이지다.
// 기기에 저장해서 앱을 껐다 켜도 남는다 (17번 작업). 게임마다 처음 쓸 때 기기에서 한 번 읽는다.

export type StageResults = ReadonlyMap<string, StageResult>;

const EMPTY: StageResults = new Map();
const resultsByGame = new Map<string, StageResults>();
const listeners = new Set<() => void>();

export function getStageResults(gameId: string): StageResults {
  let results = resultsByGame.get(gameId);
  if (!results) {
    const saved = loadStageResults(gameId);
    results = saved.length > 0 ? new Map(saved.map((result) => [result.stageId, result])) : EMPTY;
    // 화면이 같은 값을 계속 받도록 읽은 결과를 기억해 둔다 (useSyncExternalStore)
    resultsByGame.set(gameId, results);
  }
  return results;
}

// 클리어 기록을 남긴다. 이전 기록보다 좋을 때만 바꾼다 (별이 더 많거나, 같으면 값이 더 좋을 때).
// higherIsBetter: 점수처럼 클수록 좋은 기록 (비행기 슈팅)
export function recordStageResult(gameId: string, result: StageResult, higherIsBetter = false): void {
  const current = getStageResults(gameId);
  if (!isBetterResult(result, current.get(result.stageId), higherIsBetter)) return;
  // 화면이 바뀐 것을 알 수 있도록 새 Map으로 바꿔 넣는다
  const next = new Map(current).set(result.stageId, result);
  resultsByGame.set(gameId, next);
  saveStageResults(gameId, next.values());
  listeners.forEach((listener) => listener());
}

// 게임의 기록을 모두 지운다 (비행기 슈팅: 다시하기를 다 쓰면 처음부터, 2026-12-16 결정)
export function resetStageResults(gameId: string): void {
  resultsByGame.set(gameId, EMPTY);
  clearStageResults(gameId);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// 스테이지 최고 기록 (바뀌면 다시 그려진다)
export function useStageResults(gameId: string): StageResults {
  const get = () => getStageResults(gameId);
  return useSyncExternalStore(subscribe, get, get);
}
