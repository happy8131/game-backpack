import type { AudioSource } from 'expo-audio';

import { createSoundSet } from '@/feedback';

// 러너 소리. 파일은 scripts/sounds/games/runner.js 에서 코드로 만든다 (npm run sounds).
// 클리어·실패는 공통 효과음(clear, fail)을 쓴다.
export const runnerSounds = createSoundSet({
  jump: require('@/assets/sounds/games/runner/jump.wav'),
  hit: require('@/assets/sounds/games/runner/hit.wav'),
  coin: require('@/assets/sounds/games/runner/coin.wav'),
  spring: require('@/assets/sounds/games/runner/spring.wav'),
  splash: require('@/assets/sounds/games/runner/splash.wav'),
  // 러너 개편 2 (2026-12-20 18-5f)
  throw: require('@/assets/sounds/games/runner/throw.wav'),
  defeat: require('@/assets/sounds/games/runner/defeat.wav'),
  stumble: require('@/assets/sounds/games/runner/stumble.wav'),
  item: require('@/assets/sounds/games/runner/item.wav'),
  bossAppear: require('@/assets/sounds/games/runner/bossAppear.wav'),
  bossHit: require('@/assets/sounds/games/runner/bossHit.wav'),
  bossDefeat: require('@/assets/sounds/games/runner/bossDefeat.wav'),
  // 박쥐 경고 (2026-12-20)
  batWarn: require('@/assets/sounds/games/runner/batWarn.wav'),
});

export const RUNNER_MUSIC: AudioSource = require('@/assets/sounds/games/runner/bgm.wav');
