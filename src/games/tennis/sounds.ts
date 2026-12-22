import type { AudioSource } from 'expo-audio';

import { createSoundSet } from '@/feedback';

// 테니스 소리. 파일은 scripts/sounds/games/tennis.js 에서 코드로 만든다 (npm run sounds)
export const tennisSounds = createSoundSet({
  hit: require('@/assets/sounds/games/tennis/hit.wav'),
  bounce: require('@/assets/sounds/games/tennis/bounce.wav'),
  net: require('@/assets/sounds/games/tennis/net.wav'),
  pointWon: require('@/assets/sounds/games/tennis/pointWon.wav'),
  pointLost: require('@/assets/sounds/games/tennis/pointLost.wav'),
  matchPoint: require('@/assets/sounds/games/tennis/matchPoint.wav'),
});

// 배경음 (19-2c): 사장조 128bpm, 경기장 분위기
export const TENNIS_MUSIC: AudioSource = require('@/assets/sounds/games/tennis/bgm.wav');
