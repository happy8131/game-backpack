import { useSyncExternalStore } from 'react';

import { readStoredValue, writeStoredValue } from '@/storage';

// 비행기 슈팅 다시하기 횟수 (2026-12-16 결정)
// - 1단계부터 이어 하는 한 판 전체에서 3번. 다음 스테이지로 넘어가도 채워지지 않는다
// - 실패하는 순간 1번 쓴다 (나갔다 들어와도 되돌릴 수 없게)
// - 3번을 다 쓴 뒤 또 실패하면 게임 오버: 기록(열린 스테이지, 별)을 모두 지우고 1단계부터
// - 마지막 스테이지를 깨거나 게임 오버가 되면 다시 3번으로 채운다
// 기기에 저장해서 앱을 껐다 켜도 남는다 (17번 작업: 앱을 껐다 켜서 횟수를 다시 채우는 것을 막음)

export const MAX_RETRIES = 3;
const STORAGE_KEY = 'skyShooter.retriesLeft';

// 저장된 값이 없거나 이상하면 가득 찬 것으로 본다
function readSavedRetries(): number {
  const raw = readStoredValue(STORAGE_KEY);
  if (raw === null) return MAX_RETRIES;
  const saved = Number(raw);
  return Number.isInteger(saved) && saved >= 0 && saved <= MAX_RETRIES ? saved : MAX_RETRIES;
}

let retriesLeft: number | null = null;
const listeners = new Set<() => void>();

// 바뀐 값을 기억하고 기기에 저장한 뒤 화면에 알린다
function setRetries(value: number): void {
  retriesLeft = value;
  writeStoredValue(STORAGE_KEY, String(value)).catch(() => {
    // 저장에 실패해도 이번 실행 동안은 바꾼 값으로 동작한다
  });
  listeners.forEach((listener) => listener());
}

// 처음 쓸 때 기기에서 한 번 읽는다
export function getRetriesLeft(): number {
  if (retriesLeft === null) retriesLeft = readSavedRetries();
  return retriesLeft;
}

// 다시하기를 1번 쓴다. 남은 게 없으면 false (게임 오버)
export function consumeRetry(): boolean {
  const current = getRetriesLeft();
  if (current <= 0) return false;
  setRetries(current - 1);
  return true;
}

export function refillRetries(): void {
  setRetries(MAX_RETRIES);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useRetriesLeft(): number {
  return useSyncExternalStore(subscribe, getRetriesLeft, getRetriesLeft);
}
