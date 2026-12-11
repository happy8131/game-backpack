import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { AppState, Platform } from 'react-native';

import { getFeedbackSettings, subscribeFeedbackSettings } from './feedback-settings';
import { MUSIC_SOURCES, SOUND_SOURCES, type MusicName, type SoundName } from './sounds';

// 게임과 화면에서 부르는 효과음, 진동, 배경음 함수.
// 설정이 꺼져 있거나 소재가 없거나 기기에서 실패해도 오류를 내지 않고 조용히 넘어간다.

const MUSIC_VOLUME = 0.35;

const soundPlayers = new Map<SoundName, AudioPlayer>();

function getSoundPlayer(name: SoundName): AudioPlayer | null {
  const existing = soundPlayers.get(name);
  if (existing) return existing;
  const source = SOUND_SOURCES[name];
  if (source == null) return null;
  const player = createAudioPlayer(source);
  soundPlayers.set(name, player);
  return player;
}

// 효과음 재생. 같은 소리를 빠르게 다시 부르면 처음부터 다시 낸다.
export function playSound(name: SoundName): void {
  if (!getFeedbackSettings().soundEffects) return;
  try {
    const player = getSoundPlayer(name);
    if (!player) return;
    player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // 소리 재생 실패는 게임 진행에 영향을 주지 않는다
  }
}

// ---------- 진동 ----------

// selection: 아주 가벼운 톡 (선택, 칸 누르기)
// light/medium/heavy: 부딪힘 세기
// success/warning/error: 결과 알림 (클리어, 주의, 실패)
export type HapticKind = 'selection' | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

const IMPACT_STYLES = {
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
} as const;

const NOTIFICATION_TYPES = {
  success: Haptics.NotificationFeedbackType.Success,
  warning: Haptics.NotificationFeedbackType.Warning,
  error: Haptics.NotificationFeedbackType.Error,
} as const;

export function vibrate(kind: HapticKind): void {
  // 웹에서는 진동을 쓰지 않는다
  if (!getFeedbackSettings().haptics || Platform.OS === 'web') return;
  let request: Promise<void>;
  if (kind === 'selection') {
    request = Haptics.selectionAsync();
  } else if (kind in IMPACT_STYLES) {
    request = Haptics.impactAsync(IMPACT_STYLES[kind as keyof typeof IMPACT_STYLES]);
  } else {
    request = Haptics.notificationAsync(NOTIFICATION_TYPES[kind as keyof typeof NOTIFICATION_TYPES]);
  }
  request.catch(() => {
    // 진동을 지원하지 않는 기기는 무시
  });
}

// ---------- 배경음 ----------

let requestedMusic: MusicName | null = null;
let loadedMusic: MusicName | null = null;
let musicPlayer: AudioPlayer | null = null;
let appIsActive = AppState.currentState !== 'background';

// 요청된 곡, 설정, 앱 상태를 보고 배경음을 재생하거나 멈춘다
function syncMusic(): void {
  try {
    const source = requestedMusic ? MUSIC_SOURCES[requestedMusic] : null;
    const shouldPlay = source != null && appIsActive && getFeedbackSettings().music;
    if (!shouldPlay) {
      musicPlayer?.pause();
      return;
    }
    if (!musicPlayer) {
      musicPlayer = createAudioPlayer(source);
      musicPlayer.loop = true;
      musicPlayer.volume = MUSIC_VOLUME;
    } else if (loadedMusic !== requestedMusic) {
      musicPlayer.replace(source);
    }
    loadedMusic = requestedMusic;
    musicPlayer.play();
  } catch {
    // 배경음 실패는 게임 진행에 영향을 주지 않는다
  }
}

// 배경음 시작 (보통 useBackgroundMusic 훅으로 부른다)
export function playMusic(name: MusicName): void {
  requestedMusic = name;
  syncMusic();
}

export function stopMusic(): void {
  requestedMusic = null;
  syncMusic();
}

// ---------- 앱 시작 시 준비 ----------

// 루트 레이아웃에서 한 번 부른다. 소리 모드 설정, 효과음 미리 불러오기,
// 앱이 백그라운드로 가면 배경음 멈춤, 설정이 바뀌면 배경음 반영.
export function startFeedback(): () => void {
  setAudioModeAsync({
    // 무음 스위치를 켜면 소리를 내지 않는다 (게임 앱의 일반적인 동작)
    playsInSilentMode: false,
    // 사용자가 듣던 음악을 끊지 않고 함께 재생한다
    interruptionMode: 'mixWithOthers',
  }).catch(() => {});

  // 처음 누를 때 늦게 나지 않도록 미리 만들어 둔다
  try {
    (Object.keys(SOUND_SOURCES) as SoundName[]).forEach(getSoundPlayer);
  } catch {
    // 미리 불러오기에 실패해도 재생할 때 다시 시도한다
  }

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
