import { createSoundSet } from '@/feedback';

// 숫자 밀기 소리. 파일은 scripts/sounds/games/number-slide.js 에서 코드로 만든다 (npm run sounds).
// 배경음은 없음 (다른 퍼즐과 같음)
export const numberSlideSounds = createSoundSet({
  slide: require('@/assets/sounds/games/number-slide/slide.wav'),
  placed: require('@/assets/sounds/games/number-slide/placed.wav'),
});
