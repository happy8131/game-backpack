import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

// 일시정지 (액션 게임 공통): 버튼으로 멈추고 계속하기.
// 앱이 백그라운드로 가면(전화, 홈 화면 등) 자동으로 멈추고, 돌아와도 사용자가 "계속하기"를 누를 때까지 멈춰 있다.
export function usePause() {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') setPaused(true);
    });
    return () => subscription.remove();
  }, []);

  return {
    paused,
    pause: () => setPaused(true),
    resume: () => setPaused(false),
  };
}
