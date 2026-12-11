// 웹(PC 브라우저 확인용)에서는 expo-sqlite 대신 브라우저 저장소(localStorage)를 쓴다.
// expo-sqlite 웹 버전은 wasm 설정과 별도 서버 헤더가 필요해서, 확인용으로는 이쪽이 간단하다.
// 함수 모양은 index.ts(아이폰·안드로이드)와 같다.

function getLocalStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    // 브라우저 설정으로 저장소가 막혀 있으면 저장하지 않는다
    return null;
  }
}

export function readStoredValue(key: string): string | null {
  try {
    return getLocalStorage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export async function writeStoredValue(key: string, value: string): Promise<void> {
  getLocalStorage()?.setItem(key, value);
}

export async function removeStoredValue(key: string): Promise<void> {
  getLocalStorage()?.removeItem(key);
}
