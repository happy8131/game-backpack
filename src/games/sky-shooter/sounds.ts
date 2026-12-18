import type { AudioSource } from 'expo-audio';

import { createSoundSet } from '@/feedback';

// 비행기 슈팅 소리. 파일은 scripts/sounds/games/sky-shooter.js 에서 코드로 만든다 (npm run sounds).
// 클리어·실패는 공통 효과음(clear, fail)도 함께 쓴다.
export const skyShooterSounds = createSoundSet({
  shoot: require('@/assets/sounds/games/sky-shooter/shoot.wav'),
  hit: require('@/assets/sounds/games/sky-shooter/hit.wav'),
  explosion: require('@/assets/sounds/games/sky-shooter/explosion.wav'),
  bossWarning: require('@/assets/sounds/games/sky-shooter/bossWarning.wav'),
  laserCharge: require('@/assets/sounds/games/sky-shooter/laserCharge.wav'),
  laserFire: require('@/assets/sounds/games/sky-shooter/laserFire.wav'),
  powerUp: require('@/assets/sounds/games/sky-shooter/powerUp.wav'),
  heal: require('@/assets/sounds/games/sky-shooter/heal.wav'),
  specialReady: require('@/assets/sounds/games/sky-shooter/specialReady.wav'),
  special: require('@/assets/sounds/games/sky-shooter/special.wav'),
});

export const SKY_SHOOTER_MUSIC: AudioSource = require('@/assets/sounds/games/sky-shooter/bgm.wav');
