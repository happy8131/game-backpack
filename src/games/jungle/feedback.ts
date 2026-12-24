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
      jungleSounds.play('checkpoint');
      vibrate('success');
      break;
    case 'partnerJoin':
    case 'cannonEnter':
      jungleSounds.play('grab');
      vibrate('selection');
      break;
    case 'swapHit':
    case 'rideLost':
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
    case 'respawn':
    case 'team':
      break;
  }
}
