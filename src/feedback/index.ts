// 효과음, 진동, 배경음 공통 기능 (게임별 소리 목록은 src/games/<게임>/sounds.ts)
export { commonSounds } from './common-sounds';
export { vibrate, type HapticKind } from './haptics';
export {
  setFeedbackSetting,
  useFeedbackSettings,
  type FeedbackSettingKey,
  type FeedbackSettings,
} from './settings';
export { createSoundSet, useSoundSet, type SoundSet, type SoundSources } from './sound-set';
export { startFeedback } from './start';
export { useBackgroundMusic } from './use-background-music';
