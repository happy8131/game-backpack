import Storage from 'expo-sqlite/kv-store';

// 기기 안에만 저장하는 간단한 설정 값 (언어, 소리 설정, 진행 기록 등)
// 서버(Supabase)에 저장하는 데이터는 src/api에서 다룬다.

// 앱 시작 직후 화면을 그리기 전에 읽어야 하는 값에 쓴다 (동기 읽기)
export function readStoredValue(key: string): string | null {
  try {
    return Storage.getItemSync(key);
  } catch {
    // 저장소를 읽지 못하면 저장된 값이 없는 것으로 본다
    return null;
  }
}

export async function writeStoredValue(key: string, value: string): Promise<void> {
  await Storage.setItem(key, value);
}

export async function removeStoredValue(key: string): Promise<void> {
  await Storage.removeItem(key);
}
