import { createAudioPlayer, type AudioPlayer, type AudioSource } from 'expo-audio';
import { AppState } from 'react-native';

import { getFeedbackSettings, subscribeFeedbackSettings } from './settings';

// 배경음 재생기 (한 번에 한 곡). 곡은 게임마다 src/games/<게임>/sounds.ts 에 있다.

const MUSIC_VOLUME = 0.35;

let requestedMusic: AudioSource | null = null;
let loadedMusic: AudioSource | null = null;
let musicPlayer: AudioPlayer | null = null;
let appIsActive = AppState.currentState !== 'background';

// 요청된 곡, 설정, 앱 상태를 보고 배경음을 재생하거나 멈춘다
function syncMusic(): void {
  try {
    const shouldPlay = requestedMusic != null && appIsActive && getFeedbackSettings().music;
    if (!shouldPlay || requestedMusic == null) {
      musicPlayer?.pause();
      return;
    }
    if (!musicPlayer) {
      musicPlayer = createAudioPlayer(requestedMusic);
      musicPlayer.loop = true;
      musicPlayer.volume = MUSIC_VOLUME;
    } else if (loadedMusic !== requestedMusic) {
      musicPlayer.replace(requestedMusic);
    }
    loadedMusic = requestedMusic;
    musicPlayer.play();
  } catch {
    // 배경음 실패는 게임 진행에 영향을 주지 않는다
  }
}

// 배경음 시작 (보통 useBackgroundMusic 훅으로 부른다)
export function playMusic(source: AudioSource): void {
  requestedMusic = source;
  syncMusic();
}

export function stopMusic(): void {
  requestedMusic = null;
  syncMusic();
}

// 앱이 백그라운드로 가면 멈추고, 설정에서 배경음을 끄고 켜면 바로 반영한다
export function startMusicSync(): () => void {
  const appStateSubscription = AppState.addEventListener('change', (state) => {
    appIsActive = state === 'active';
    syncMusic();
  });
  const unsubscribeSettings = subscribeFeedbackSettings(syncMusic);
  return () => {
    appStateSubscription.remove();
    unsubscribeSettings();
  };
}
