import { createSoundSet } from '@/feedback';

// 틱택토 소리. 파일은 scripts/sounds/games/tic-tac-toe.js 에서 코드로 만든다 (npm run sounds).
// 승리·패배는 공통 효과음(clear, fail)을 쓴다. 배경음은 없음 (2026-12-14 결정).
export const ticTacToeSounds = createSoundSet({
  placeX: require('@/assets/sounds/games/tic-tac-toe/placeX.wav'),
  placeO: require('@/assets/sounds/games/tic-tac-toe/placeO.wav'),
  draw: require('@/assets/sounds/games/tic-tac-toe/draw.wav'),
});
