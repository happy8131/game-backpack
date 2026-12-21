import { readStoredValue, writeStoredValue } from '@/storage';

import { ALL_DRIVERS, type Driver } from './world';

// 내 차 운전사 고르기 (2026-12-21 사용자 결정: 겉모습만, 성능은 모두 같다).
// 고른 동물은 기기에 저장해서 다음에도 그대로 쓴다. 고른 동물은 상대에서 빠지고 남은 5마리가 상대로 나온다
export const DRIVERS = ALL_DRIVERS;

const STORAGE_KEY = 'roadRacer.driver';

export function loadDriver(): Driver {
  const saved = readStoredValue(STORAGE_KEY);
  return DRIVERS.find((driver) => driver === saved) ?? 'fox';
}

export function saveDriver(driver: Driver): void {
  // 저장에 실패해도 이번 판은 고른 동물로 달린다
  writeStoredValue(STORAGE_KEY, driver).catch(() => {});
}
