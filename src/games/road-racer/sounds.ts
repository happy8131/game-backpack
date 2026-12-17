import type { AudioSource } from 'expo-audio';

import { createSoundSet } from '@/feedback';

// 로드 레이서 소리. 파일은 scripts/sounds/games/road-racer.js 에서 코드로 만든다 (npm run sounds).
// 3위 안으로 결승하면 공통 클리어음(clear)을 쓴다.
export const roadRacerSounds = createSoundSet({
  count: require('@/assets/sounds/games/road-racer/count.wav'),
  go: require('@/assets/sounds/games/road-racer/go.wav'),
  boost: require('@/assets/sounds/games/road-racer/boost.wav'),
  pad: require('@/assets/sounds/games/road-racer/pad.wav'),
  can: require('@/assets/sounds/games/road-racer/can.wav'),
  hitCone: require('@/assets/sounds/games/road-racer/hitCone.wav'),
  hitOil: require('@/assets/sounds/games/road-racer/hitOil.wav'),
  hitTruck: require('@/assets/sounds/games/road-racer/hitTruck.wav'),
  bump: require('@/assets/sounds/games/road-racer/bump.wav'),
  overtake: require('@/assets/sounds/games/road-racer/overtake.wav'),
  offRoad: require('@/assets/sounds/games/road-racer/offRoad.wav'),
  finish: require('@/assets/sounds/games/road-racer/finish.wav'),
});

// 게임 중 배경음 자리에는 음악 대신 경주 소리(엔진·바람·지나가는 차)를 반복한다 (2026-12-18 사용자 요청)
export const ROAD_RACER_MUSIC: AudioSource = require('@/assets/sounds/games/road-racer/bgm.wav');
