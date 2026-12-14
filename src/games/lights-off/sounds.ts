import { createSoundSet } from '@/feedback';

// 불 끄기 소리. 파일은 scripts/sounds/games/lights-off.js 에서 코드로 만든다 (npm run sounds).
// 배경음은 없음 (2026-12-14 결정).
export const lightsOffSounds = createSoundSet({
  lightOn: require('@/assets/sounds/games/lights-off/lightOn.wav'),
  lightOff: require('@/assets/sounds/games/lights-off/lightOff.wav'),
});
