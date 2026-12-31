import { commonSounds, vibrate } from '@/feedback';

import { jungleSounds } from './sounds';
import type { JungleEvent } from './world';

// 게임 사건에 맞는 효과음과 진동
export function playJungleFeedback(event: JungleEvent): void {
  switch (event.type) {
    case 'start':
      commonSounds.play('tap');
      vibrate('selection');
      break;
    case 'jump':
      jungleSounds.play('jump');
      break;
    case 'flap':
      jungleSounds.play('throw');
      vibrate('selection');
      break;
    case 'roll':
      jungleSounds.play('roll');
      vibrate('selection');
      break;
    case 'grab':
      jungleSounds.play('grab');
      vibrate('selection');
      break;
    case 'throw':
      jungleSounds.play('throw');
      vibrate('selection');
      break;
    case 'fruit':
      // 자주 나므로 진동 없이 소리만
      jungleSounds.play('fruit');
      break;
    case 'ram':
      jungleSounds.play('ram');
      vibrate('heavy');
      break;
    case 'defeat':
      jungleSounds.play('stomp');
      vibrate('light');
      break;
    case 'coconutBreak':
      vibrate('light');
      break;
    case 'checkpoint':
      jungleSounds.play('checkpoint');
      vibrate('light');
      break;
    case 'down':
      jungleSounds.play('hit');
      vibrate('heavy');
      break;
    case 'clear':
      commonSounds.play('clear');
      vibrate('success');
      break;
    case 'fail':
      commonSounds.play('fail');
      vibrate('error');
      break;
    // 19-3b: 두 주인공·상자·탈 것·대포·덩굴 (소리는 19-3d에서 이 게임 것으로)
    case 'swap':
    case 'lifeUp':
    case 'statue':
      jungleSounds.play('checkpoint');
      vibrate('success');
      break;
    case 'partnerJoin':
    case 'cannonEnter':
    case 'fireflyJoin':
      jungleSounds.play('grab');
      vibrate('selection');
      break;
    case 'swapHit':
    case 'rideLost':
    case 'fireflyLost':
      jungleSounds.play('hit');
      vibrate('medium');
      break;
    case 'boxBreak':
      jungleSounds.play('stomp');
      vibrate('light');
      break;
    case 'mount':
    case 'bounce':
      jungleSounds.play('checkpoint');
      vibrate('light');
      break;
    case 'charge':
    case 'vineGrab':
    case 'boulderRoll':
    case 'snowballRoll':
    case 'spoutLaunch':
    case 'pangolinCurl':
      jungleSounds.play('roll');
      vibrate('selection');
      break;
    case 'cannonFire':
      jungleSounds.play('boom');
      vibrate('medium');
      break;
    case 'vineJump':
      jungleSounds.play('jump');
      break;
    // 19-3c1: 글자·깨지는 벽·보너스 방·앵무새·보스 (소리는 19-3d에서 이 게임 것으로)
    case 'letter':
    case 'bonusEnter':
      jungleSounds.play('fruit');
      vibrate('light');
      break;
    case 'wallBreak':
    case 'bossAppear':
    case 'boulderBreak':
    case 'snowballBreak':
    case 'bossWave':
      jungleSounds.play('boom');
      vibrate('medium');
      break;
    case 'bossHit':
      jungleSounds.play('stomp');
      vibrate('heavy');
      break;
    case 'bossSlam':
      jungleSounds.play('ram');
      vibrate('heavy');
      break;
    case 'rockFall':
      jungleSounds.play('stomp');
      vibrate('light');
      break;
    case 'bossDefeat':
      jungleSounds.play('boom');
      vibrate('success');
      break;
    case 'bonusExit':
    case 'bossLaugh':
    case 'batSwoop':
    case 'queenCall':
    case 'turtleBite':
    case 'spit':
    case 'respawn':
    case 'team':
      break;
  }
}
