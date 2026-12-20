import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect } from 'react';

// 화면 방향 (2026-12-21 도토리 대모험 가로 화면): 앱은 세로로 고정하고, 가로 게임 화면에서만 가로로 돌린다.
// 웹이나 지원하지 않는 기기에서는 실패해도 그냥 넘어간다

function lock(orientation: ScreenOrientation.OrientationLock): void {
  ScreenOrientation.lockAsync(orientation).catch(() => {});
}

// 앱을 켤 때 한 번: 세로로 고정 (앱 설정은 가로도 허용해 두었다)
export function lockPortrait(): void {
  lock(ScreenOrientation.OrientationLock.PORTRAIT_UP);
}

// 이 화면이 떠 있는 동안 가로로 돌리고, 나가면 다시 세로로
export function useLandscape(): void {
  useEffect(() => {
    lock(ScreenOrientation.OrientationLock.LANDSCAPE);
    return () => lockPortrait();
  }, []);
}
