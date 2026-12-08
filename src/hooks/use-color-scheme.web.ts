import { useSyncExternalStore } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

// 구독할 외부 변화가 없으므로 아무것도 하지 않는 구독 함수
const subscribe = () => () => {};

/**
 * 웹 정적 렌더링을 지원하기 위해, 클라이언트에서 하이드레이션이 끝난 뒤에만 실제 색상 모드를 쓴다.
 * (서버 렌더링 결과는 항상 'light')
 */
export function useColorScheme() {
  // 서버 스냅샷은 false, 클라이언트 스냅샷은 true → effect 안에서 setState하지 않고 하이드레이션 여부를 판단
  const hasHydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const colorScheme = useRNColorScheme();

  if (hasHydrated) {
    return colorScheme;
  }

  return 'light';
}
