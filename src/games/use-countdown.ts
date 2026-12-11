import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

type CountdownOptions = {
  // 시작 시간(초)
  seconds: number;
  // true일 때만 줄어든다 (게임 시작 전, 끝난 뒤에는 false)
  running: boolean;
  // 이 값이 바뀌면 처음 시간으로 되돌린다 (새 판, 다시 하기)
  resetKey: string | number;
};

type CountdownState = { resetKey: string | number; remaining: number };

// 게임 제한 시간 카운트다운 (1초 단위). 앱이 백그라운드로 가면 멈춘다.
export function useCountdown({ seconds, running, resetKey }: CountdownOptions): number {
  const [state, setState] = useState<CountdownState>({ resetKey, remaining: seconds });
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => setAppActive(next === 'active'));
    return () => subscription.remove();
  }, []);

  // 판이 바뀌었으면 저장된 남은 시간 대신 처음 시간을 쓴다
  const remaining = state.resetKey === resetKey ? state.remaining : seconds;
  const ticking = running && appActive && remaining > 0;

  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => {
      setState((previous) => {
        const current = previous.resetKey === resetKey ? previous.remaining : seconds;
        return { resetKey, remaining: Math.max(0, current - 1) };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [ticking, resetKey, seconds]);

  return remaining;
}
