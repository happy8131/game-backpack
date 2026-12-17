import { commonSounds, vibrate } from '@/feedback';

import { bubbleOtterSounds } from './sounds';
import type { BubbleEvent } from './world';

// 게임 사건에 맞는 효과음과 진동 (점수 갱신 사건은 소리 없음)
export function playBubbleOtterFeedback(event: BubbleEvent): void {
  switch (event.type) {
    case 'jump':
      bubbleOtterSounds.play('jump');
      break;
    case 'shoot':
      // 자주 나므로 진동 없이
      bubbleOtterSounds.play('shoot');
      break;
    case 'pop':
      bubbleOtterSounds.play('pop');
      break;
    case 'bounce':
      bubbleOtterSounds.play('bounce');
      vibrate('selection');
      break;
    case 'trap':
      bubbleOtterSounds.play('trap');
      vibrate('light');
      break;
    case 'kill':
      bubbleOtterSounds.play('kill');
      vibrate(event.count >= 2 ? 'success' : 'medium');
      break;
    case 'treat':
      bubbleOtterSounds.play('treat');
      break;
    case 'escape':
      bubbleOtterSounds.play('escape');
      vibrate('light');
      break;
    case 'hit':
      bubbleOtterSounds.play('hit');
      vibrate('heavy');
      break;
    case 'hurry':
      bubbleOtterSounds.play('hurry');
      vibrate('warning');
      break;
    case 'bossThrow':
      bubbleOtterSounds.play('bossThrow');
      break;
    case 'bossLand':
      bubbleOtterSounds.play('bossLand');
      vibrate('medium');
      break;
    case 'bossHit':
      bubbleOtterSounds.play('bossHit');
      vibrate('light');
      break;
    case 'bossDefeated':
      bubbleOtterSounds.play('bossDefeated');
      vibrate('success');
      break;
    case 'cannon':
      bubbleOtterSounds.play('powerUp');
      vibrate('success');
      break;
    case 'jet':
      bubbleOtterSounds.play('jet');
      vibrate('light');
      break;
    case 'heal':
      bubbleOtterSounds.play('heal');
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
  }
}
