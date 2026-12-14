import type { AudioSource } from 'expo-audio';

import { createSoundSet } from '@/feedback';

// 불 끄기 소리. 파일은 scripts/sounds/games/lights-off.js 에서 코드로 만든다 (npm run sounds).
export const lightsOffSounds = createSoundSet({
  lightOn: require('@/assets/sounds/games/lights-off/lightOn.wav'),
  lightOff: require('@/assets/sounds/games/lights-off/lightOff.wav'),
});

export const LIGHTS_OFF_MUSIC: AudioSource = require('@/assets/sounds/games/lights-off/bgm.wav');
