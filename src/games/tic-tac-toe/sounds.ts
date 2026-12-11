import type { AudioSource } from 'expo-audio';

// 틱택토 소리. 파일은 scripts/sounds/games/tic-tac-toe.js 에서 코드로 만든다 (npm run sounds).
// 효과음(놓기, 승리 줄)은 12번 작업에서 createSoundSet으로 추가한다.
export const TIC_TAC_TOE_MUSIC: AudioSource = require('@/assets/sounds/games/tic-tac-toe/bgm.wav');
