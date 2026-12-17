import { readStoredValue, removeStoredValue, writeStoredValue } from '@/storage';

import type { StageResult, StarCount } from './stages';

// 스테이지 기록을 기기에 저장하고 읽는다 (17번 작업).
// 게임마다 키 하나(progress.<게임 id>)에 [{ stageId, stars, score }, …] JSON으로 둔다.
// 서버(Supabase)에 올리는 것은 25번(계정 연결)에서 src/api가 맡는다.

function storageKey(gameId: string): string {
  return `progress.${gameId}`;
}

function isStarCount(value: unknown): value is StarCount {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

// 저장된 값 하나가 올바른 기록인지 (앱 업데이트나 손상으로 모양이 다르면 버린다)
function toStageResult(value: unknown): StageResult | null {
  if (typeof value !== 'object' || value === null) return null;
  const { stageId, stars, score } = value as Record<string, unknown>;
  if (typeof stageId !== 'string' || !isStarCount(stars) || typeof score !== 'number' || !Number.isFinite(score)) {
    return null;
  }
  return { stageId, stars, score };
}

// 저장된 기록을 읽는다. 없거나 읽을 수 없으면 빈 목록
export function loadStageResults(gameId: string): StageResult[] {
  const raw = readStoredValue(storageKey(gameId));
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(toStageResult).filter((result): result is StageResult => result !== null);
  } catch {
    return [];
  }
}

export function saveStageResults(gameId: string, results: Iterable<StageResult>): void {
  writeStoredValue(storageKey(gameId), JSON.stringify([...results])).catch(() => {
    // 저장에 실패해도 이번 실행 동안은 기록이 남는다
  });
}

export function clearStageResults(gameId: string): void {
  removeStoredValue(storageKey(gameId)).catch(() => {});
}
