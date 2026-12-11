import type { AudioSource } from 'expo-audio';
import { useEffect } from 'react';

import { playMusic, stopMusic } from './music';

// 화면이 떠 있는 동안 배경음을 반복 재생한다. null이면 재생하지 않는다.
// 설정에서 배경음을 끄거나 앱이 백그라운드로 가면 music.ts에서 알아서 멈춘다.
export function useBackgroundMusic(source: AudioSource | null): void {
  useEffect(() => {
    if (source == null) return;
    playMusic(source);
    return () => stopMusic();
  }, [source]);
}
