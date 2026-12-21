import { createSoundSet } from '@/feedback';

// 테니스 소리. 파일은 scripts/sounds/games/tennis.js 에서 코드로 만든다 (npm run sounds). 배경음은 19-2c
export const tennisSounds = createSoundSet({
  hit: require('@/assets/sounds/games/tennis/hit.wav'),
  bounce: require('@/assets/sounds/games/tennis/bounce.wav'),
  net: require('@/assets/sounds/games/tennis/net.wav'),
  pointWon: require('@/assets/sounds/games/tennis/pointWon.wav'),
  pointLost: require('@/assets/sounds/games/tennis/pointLost.wav'),
  matchPoint: require('@/assets/sounds/games/tennis/matchPoint.wav'),
});
