import { createSoundSet } from '@/feedback';

// 정글 모험 소리. 19-3a에서는 도토리 대모험 효과음을 임시로 빌려 쓴다.
// 19-3d에서 scripts/sounds/games/jungle.js로 이 게임 소리와 배경음을 따로 만들어 바꾼다. 클리어·실패는 공통 효과음
export const jungleSounds = createSoundSet({
  jump: require('@/assets/sounds/games/runner/jump.wav'),
  hit: require('@/assets/sounds/games/runner/hit.wav'),
  fruit: require('@/assets/sounds/games/runner/coin.wav'),
  stomp: require('@/assets/sounds/games/runner/defeat.wav'),
  // 멧돼지 들이받기: 묵직한 "쿵" (2027-01-01, scripts/sounds/games/jungle.js)
  ram: require('@/assets/sounds/games/jungle/ram.wav'),
  roll: require('@/assets/sounds/games/runner/stumble.wav'),
  grab: require('@/assets/sounds/games/runner/item.wav'),
  throw: require('@/assets/sounds/games/runner/throw.wav'),
  checkpoint: require('@/assets/sounds/games/runner/spring.wav'),
  // 19-3b: 대포 쏘기
  boom: require('@/assets/sounds/games/runner/bossHit.wav'),
});

// 배경음은 19-3d에서 만든다
export const JUNGLE_MUSIC = null;
