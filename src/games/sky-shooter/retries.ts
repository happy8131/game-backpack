import { useSyncExternalStore } from 'react';

// 비행기 슈팅 다시하기 횟수 (2026-12-16 결정)
// - 1단계부터 이어 하는 한 판 전체에서 3번. 다음 스테이지로 넘어가도 채워지지 않는다
// - 실패하는 순간 1번 쓴다 (나갔다 들어와도 되돌릴 수 없게)
// - 3번을 다 쓴 뒤 또 실패하면 게임 오버: 기록(열린 스테이지, 별)을 모두 지우고 1단계부터
// - 마지막 스테이지를 깨거나 게임 오버가 되면 다시 3번으로 채운다
// 지금은 앱이 켜져 있는 동안만 기억한다. 17번 작업(기기 저장)에서 진행 기록과 함께 저장한다.

export const MAX_RETRIES = 3;

let retriesLeft = MAX_RETRIES;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function getRetriesLeft(): number {
  return retriesLeft;
}

// 다시하기를 1번 쓴다. 남은 게 없으면 false (게임 오버)
export function consumeRetry(): boolean {
  if (retriesLeft <= 0) return false;
  retriesLeft -= 1;
  notify();
  return true;
}

export function refillRetries(): void {
  retriesLeft = MAX_RETRIES;
  notify();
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
