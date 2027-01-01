import { createSoundSet } from '@/feedback';

import { JUNGLE_WORLDS } from './worlds';

// 정글 모험 소리 (2027-01-01 전용으로 새로 만듦: scripts/sounds/games/jungle.js). 클리어·실패는 공통 효과음
export const jungleSounds = createSoundSet({
  jump: require('@/assets/sounds/games/jungle/jump.wav'),
  roll: require('@/assets/sounds/games/jungle/roll.wav'),
  flap: require('@/assets/sounds/games/jungle/flap.wav'),
  gallop: require('@/assets/sounds/games/jungle/gallop.wav'),
  hop: require('@/assets/sounds/games/jungle/hop.wav'),
  rope: require('@/assets/sounds/games/jungle/rope.wav'),
  grab: require('@/assets/sounds/games/jungle/grab.wav'),
  throw: require('@/assets/sounds/games/jungle/throw.wav'),
  ironBreak: require('@/assets/sounds/games/jungle/ironBreak.wav'),
  woodBreak: require('@/assets/sounds/games/jungle/woodBreak.wav'),
  stomp: require('@/assets/sounds/games/jungle/stomp.wav'),
  bounce: require('@/assets/sounds/games/jungle/bounce.wav'),
  spit: require('@/assets/sounds/games/jungle/spit.wav'),
  frog: require('@/assets/sounds/games/jungle/frog.wav'),
  hiss: require('@/assets/sounds/games/jungle/hiss.wav'),
  lizard: require('@/assets/sounds/games/jungle/lizard.wav'),
  tire: require('@/assets/sounds/games/jungle/tire.wav'),
  tireHigh: require('@/assets/sounds/games/jungle/tireHigh.wav'),
  stopHit: require('@/assets/sounds/games/jungle/stopHit.wav'),
  stopTick: require('@/assets/sounds/games/jungle/stopTick.wav'),
  goAgain: require('@/assets/sounds/games/jungle/goAgain.wav'),
  buzz: require('@/assets/sounds/games/jungle/buzz.wav'),
  screech: require('@/assets/sounds/games/jungle/screech.wav'),
  bite: require('@/assets/sounds/games/jungle/bite.wav'),
  queen: require('@/assets/sounds/games/jungle/queen.wav'),
  ram: require('@/assets/sounds/games/jungle/ram.wav'),
  hit: require('@/assets/sounds/games/jungle/hit.wav'),
  fruit: require('@/assets/sounds/games/jungle/fruit.wav'),
  letter: require('@/assets/sounds/games/jungle/letter.wav'),
  lifeUp: require('@/assets/sounds/games/jungle/lifeUp.wav'),
  checkpoint: require('@/assets/sounds/games/jungle/checkpoint.wav'),
  partner: require('@/assets/sounds/games/jungle/partner.wav'),
  mount: require('@/assets/sounds/games/jungle/mount.wav'),
  secret: require('@/assets/sounds/games/jungle/secret.wav'),
  cannon: require('@/assets/sounds/games/jungle/cannon.wav'),
  rockBreak: require('@/assets/sounds/games/jungle/rockBreak.wav'),
  rockFall: require('@/assets/sounds/games/jungle/rockFall.wav'),
  bossAppear: require('@/assets/sounds/games/jungle/bossAppear.wav'),
  bossDash: require('@/assets/sounds/games/jungle/bossDash.wav'),
  bossLaugh: require('@/assets/sounds/games/jungle/bossLaugh.wav'),
  bossHit: require('@/assets/sounds/games/jungle/bossHit.wav'),
  bossDefeat: require('@/assets/sounds/games/jungle/bossDefeat.wav'),
});

// 배경음은 월드마다 다르다. 지금은 정글 월드만 있고, 나머지 월드는 그 월드를 꾸밀 때 만든다
const WORLD_MUSIC = {
  jungle: {
    course: require('@/assets/sounds/games/jungle/bgm.wav'),
    boss: require('@/assets/sounds/games/jungle/boss.wav'),
  },
};

// 지금 틀 곡: 지도와 보통 스테이지는 그 월드 곡, 보스 스테이지는 싸움 곡. 없으면 null
export function jungleMusicFor(worldIndex: number, isBossStage: boolean) {
  if (JUNGLE_WORLDS[worldIndex]?.id !== 'jungle') return null;
  return isBossStage ? WORLD_MUSIC.jungle.boss : WORLD_MUSIC.jungle.course;
}
