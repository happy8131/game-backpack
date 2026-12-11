import { createSoundSet } from './sound-set';

// 여러 게임과 화면이 함께 쓰는 효과음 (게임 전용 소리는 src/games/<게임>/sounds.ts)
// 파일은 scripts/sounds/common.js 에서 코드로 만든다 (npm run sounds).
export const commonSounds = createSoundSet({
  tap: require('@/assets/sounds/common/tap.wav'),
  star: require('@/assets/sounds/common/star.wav'),
  clear: require('@/assets/sounds/common/clear.wav'),
  fail: require('@/assets/sounds/common/fail.wav'),
});
