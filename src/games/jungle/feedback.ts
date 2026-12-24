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
    case 'respawn':
      break;
  }
}
