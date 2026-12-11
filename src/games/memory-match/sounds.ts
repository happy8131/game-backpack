import type { AudioSource } from 'expo-audio';

import { createSoundSet } from '@/feedback';

// 짝 맞추기 소리. 파일은 scripts/sounds/games/memory-match.js 에서 코드로 만든다 (npm run sounds).
export const memoryMatchSounds = createSoundSet({
  flip: require('@/assets/sounds/games/memory-match/flip.wav'),
  match: require('@/assets/sounds/games/memory-match/match.wav'),
  mismatch: require('@/assets/sounds/games/memory-match/mismatch.wav'),
});

export const MEMORY_MATCH_MUSIC: AudioSource = require('@/assets/sounds/games/memory-match/bgm.wav');
