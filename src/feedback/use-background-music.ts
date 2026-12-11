import { useEffect } from 'react';

import { playMusic, stopMusic } from './feedback';
import type { MusicName } from './sounds';

// 화면이 떠 있는 동안 배경음을 반복 재생한다. null이면 재생하지 않는다.
// 설정에서 배경음을 끄거나 앱이 백그라운드로 가면 feedback.ts에서 알아서 멈춘다.
export function useBackgroundMusic(name: MusicName | null): void {
  useEffect(() => {
    if (!name) return;
    playMusic(name);
    return () => stopMusic();
  }, [name]);
}
