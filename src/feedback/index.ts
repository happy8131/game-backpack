// 효과음, 진동, 배경음 공통 기능
export { playSound, startFeedback, vibrate, type HapticKind } from './feedback';
export {
  setFeedbackSetting,
  useFeedbackSettings,
  type FeedbackSettingKey,
  type FeedbackSettings,
} from './feedback-settings';
export { type MusicName, type SoundName } from './sounds';
export { useBackgroundMusic } from './use-background-music';
