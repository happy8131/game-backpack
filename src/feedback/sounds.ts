import type { AudioSource } from 'expo-audio';

// 앱 안에 포함한 소리 목록. 파일은 scripts/generate-sounds.js 로 코드에서 만든다 (npm run sounds).
// 값이 null이면 아직 소재가 없는 것으로 보고 조용히 넘어간다 (게임 코드는 그대로 둬도 됨).
export const SOUND_SOURCES = {
  tap: require('@/assets/sounds/tap.wav'),
  flip: require('@/assets/sounds/flip.wav'),
  match: require('@/assets/sounds/match.wav'),
  mismatch: require('@/assets/sounds/mismatch.wav'),
  clear: require('@/assets/sounds/clear.wav'),
  fail: require('@/assets/sounds/fail.wav'),
  star: require('@/assets/sounds/star.wav'),
  jump: require('@/assets/sounds/jump.wav'),
  shoot: require('@/assets/sounds/shoot.wav'),
  hit: require('@/assets/sounds/hit.wav'),
  explosion: require('@/assets/sounds/explosion.wav'),
} satisfies Record<string, AudioSource | null>;

export type SoundName = keyof typeof SOUND_SOURCES;

// 배경음 목록. 게임별 곡이 생기면 여기에 추가한다.
export const MUSIC_SOURCES = {
  main: require('@/assets/sounds/bgm-main.wav'),
} satisfies Record<string, AudioSource | null>;

export type MusicName = keyof typeof MUSIC_SOURCES;
