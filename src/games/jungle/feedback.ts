import { commonSounds, vibrate } from '@/feedback';

import { jungleSounds } from './sounds';
import type { JungleEvent } from './world';

// 게임 사건에 맞는 효과음과 진동 (2027-01-01 소리를 모두 이 게임 전용으로 바꿈)
export function playJungleFeedback(event: JungleEvent): void {
  switch (event.type) {
    case 'start':
      commonSounds.play('tap');
      vibrate('selection');
      break;
    // ---- 움직임 ----
    case 'jump':
    case 'vineJump':
      jungleSounds.play('jump');
      break;
    case 'tire':
      jungleSounds.play(event.high ? 'tireHigh' : 'tire');
      vibrate(event.high ? 'light' : 'selection');
      break;
    case 'flap':
      jungleSounds.play('flap');
      vibrate('selection');
      break;
    case 'roll':
    case 'charge':
    case 'boulderRoll':
    case 'snowballRoll':
    case 'spoutLaunch':
    case 'pangolinCurl':
      jungleSounds.play('roll');
      vibrate('selection');
      break;
    case 'vineGrab':
      jungleSounds.play('rope');
      vibrate('selection');
      break;
    case 'gallop':
      jungleSounds.play('gallop');
      break;
    case 'hop':
      jungleSounds.play('hop');
      break;
    // ---- 통과 상자 ----
    case 'grab':
    case 'cannonEnter':
      jungleSounds.play('grab');
      vibrate('selection');
      break;
    case 'throw':
      jungleSounds.play('throw');
      vibrate('selection');
      break;
    case 'coconutBreak':
      jungleSounds.play(event.iron ? 'ironBreak' : 'woodBreak');
      vibrate('light');
      break;
    case 'boxBreak':
      jungleSounds.play('woodBreak');
      vibrate('light');
      break;
    // ---- 적과 다침 ----
    case 'defeat':
      jungleSounds.play('stomp');
      vibrate('light');
      break;
    case 'ram':
    case 'bossSlam':
      jungleSounds.play('ram');
      vibrate('heavy');
      break;
    case 'bounce':
      jungleSounds.play('bounce');
      vibrate('light');
      break;
    case 'spit':
      jungleSounds.play('spit');
      break;
    // 공격하는 소리 (진동은 맞았을 때만)
    case 'frogHop':
      jungleSounds.play('frog');
      break;
    case 'stopHit':
      jungleSounds.play('stopHit');
      vibrate('medium');
      break;
    case 'stopTick':
      jungleSounds.play('stopTick');
      break;
    case 'goAgain':
      jungleSounds.play('goAgain');
      vibrate('light');
      break;
    case 'snakeHiss':
      jungleSounds.play('hiss');
      break;
    case 'lizardHop':
      jungleSounds.play('lizard');
      break;
    case 'waspBuzz':
      jungleSounds.play('buzz');
      break;
    case 'batSwoop':
      jungleSounds.play('screech');
      break;
    case 'turtleBite':
      jungleSounds.play('bite');
      break;
    case 'queenSwoop':
    case 'queenCall':
      jungleSounds.play('queen');
      break;
    case 'bossDash':
      jungleSounds.play('bossDash');
      vibrate('medium');
      break;
    case 'down':
      jungleSounds.play('hit');
      vibrate('heavy');
      break;
    case 'swapHit':
    case 'rideLost':
    case 'fireflyLost':
      jungleSounds.play('hit');
      vibrate('medium');
      break;
    // ---- 얻는 것 (과일은 자주 나므로 진동 없이) ----
    case 'fruit':
      jungleSounds.play('fruit');
      break;
    case 'letter':
      jungleSounds.play('letter');
      vibrate('light');
      break;
    case 'lifeUp':
    case 'statue':
      jungleSounds.play('lifeUp');
      vibrate('success');
      break;
    case 'checkpoint':
      jungleSounds.play('checkpoint');
      vibrate('light');
      break;
    case 'swap':
    case 'partnerJoin':
    case 'fireflyJoin':
      jungleSounds.play('partner');
      vibrate('selection');
      break;
    case 'mount':
      jungleSounds.play('mount');
      vibrate('light');
      break;
    case 'bonusEnter':
    case 'bonusExit':
      jungleSounds.play('secret');
      vibrate('light');
      break;
    // ---- 큰 것과 보스 ----
    case 'cannonFire':
      jungleSounds.play('cannon');
      vibrate('medium');
      break;
    case 'wallBreak':
    case 'boulderBreak':
    case 'snowballBreak':
    case 'bossWave':
      jungleSounds.play('rockBreak');
      vibrate('medium');
      break;
    case 'rockFall':
      jungleSounds.play('rockFall');
      vibrate('light');
      break;
    case 'bossAppear':
      jungleSounds.play('bossAppear');
      vibrate('medium');
      break;
    case 'bossLaugh':
      jungleSounds.play('bossLaugh');
      break;
    case 'bossHit':
    case 'bossStun':
      jungleSounds.play('bossHit');
      vibrate('heavy');
      break;
    case 'bossDefeat':
      jungleSounds.play('bossDefeat');
      vibrate('success');
      break;
    case 'clear':
      commonSounds.play('clear');
      vibrate('success');
      break;
    case 'fail':
      commonSounds.play('fail');
      vibrate('error');
      break;
    // 소리 없음
    case 'respawn':
    case 'team':
      break;
  }
}
