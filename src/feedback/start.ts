import { setAudioModeAsync } from 'expo-audio';

import { commonSounds } from './common-sounds';
import { startMusicSync } from './music';

// 루트 레이아웃에서 한 번 부른다: 소리 모드 설정, 공통 효과음 미리 불러오기, 배경음 상태 반영
export function startFeedback(): () => void {
  setAudioModeAsync({
    // 무음 스위치를 켜면 소리를 내지 않는다 (게임 앱의 일반적인 동작)
    playsInSilentMode: false,
    // 사용자가 듣던 음악을 끊지 않고 함께 재생한다
    interruptionMode: 'mixWithOthers',
  }).catch(() => {});
  commonSounds.preload();
  return startMusicSync();
}
