import type { AudioSource } from 'expo-audio';

import { createSoundSet } from '@/feedback';

// 버블 해달 소리. 파일은 scripts/sounds/games/bubble-otter.js 에서 코드로 만든다 (npm run sounds).
// 클리어·실패는 공통 효과음(clear, fail)을 쓴다.
export const bubbleOtterSounds = createSoundSet({
  jump: require('@/assets/sounds/games/bubble-otter/jump.wav'),
  shoot: require('@/assets/sounds/games/bubble-otter/shoot.wav'),
  pop: require('@/assets/sounds/games/bubble-otter/pop.wav'),
  bounce: require('@/assets/sounds/games/bubble-otter/bounce.wav'),
  trap: require('@/assets/sounds/games/bubble-otter/trap.wav'),
  kill: require('@/assets/sounds/games/bubble-otter/kill.wav'),
  treat: require('@/assets/sounds/games/bubble-otter/treat.wav'),
  escape: require('@/assets/sounds/games/bubble-otter/escape.wav'),
  hit: require('@/assets/sounds/games/bubble-otter/hit.wav'),
  hurry: require('@/assets/sounds/games/bubble-otter/hurry.wav'),
  bossThrow: require('@/assets/sounds/games/bubble-otter/bossThrow.wav'),
  bossLand: require('@/assets/sounds/games/bubble-otter/bossLand.wav'),
  bossHit: require('@/assets/sounds/games/bubble-otter/bossHit.wav'),
  bossDefeated: require('@/assets/sounds/games/bubble-otter/bossDefeated.wav'),
  powerUp: require('@/assets/sounds/games/bubble-otter/powerUp.wav'),
  jet: require('@/assets/sounds/games/bubble-otter/jet.wav'),
  heal: require('@/assets/sounds/games/bubble-otter/heal.wav'),
});

export const BUBBLE_OTTER_MUSIC: AudioSource = require('@/assets/sounds/games/bubble-otter/bgm.wav');
