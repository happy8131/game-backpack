import { useSyncExternalStore } from 'react';

import { isBetterResult, type StageResult } from './stages';

// 게임별 스테이지 최고 기록 (스테이지 id → 별 개수와 기록 값). 기록이 있으면 클리어한 스테이지다.
// 지금은 앱이 켜져 있는 동안만 기억한다. 17번 작업에서 기기 저장으로 바꾼다 (이 파일만 고치면 됨).

export type StageResults = ReadonlyMap<string, StageResult>;

const EMPTY: StageResults = new Map();
const resultsByGame = new Map<string, StageResults>();
const listeners = new Set<() => void>();

export function getStageResults(gameId: string): StageResults {
  return resultsByGame.get(gameId) ?? EMPTY;
}

// 클리어 기록을 남긴다. 이전 기록보다 좋을 때만 바꾼다 (별이 더 많거나, 같으면 값이 더 좋을 때).
// higherIsBetter: 점수처럼 클수록 좋은 기록 (비행기 슈팅)
export function recordStageResult(gameId: string, result: StageResult, higherIsBetter = false): void {
  const current = getStageResults(gameId);
  if (!isBetterResult(result, current.get(result.stageId), higherIsBetter)) return;
  // 화면이 바뀐 것을 알 수 있도록 새 Map으로 바꿔 넣는다
  resultsByGame.set(gameId, new Map(current).set(result.stageId, result));
  listeners.forEach((listener) => listener());
}

// 게임의 기록을 모두 지운다 (비행기 슈팅: 다시하기를 다 쓰면 처음부터, 2026-12-16 결정)
export function resetStageResults(gameId: string): void {
  resultsByGame.delete(gameId);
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
