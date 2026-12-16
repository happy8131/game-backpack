import { commonSounds, vibrate } from '@/feedback';

import { runnerSounds } from './sounds';
import type { RunnerEvent } from './world';

// 게임 사건에 맞는 효과음과 진동
export function playRunnerFeedback(event: RunnerEvent): void {
  switch (event.type) {
    case 'start':
      commonSounds.play('tap');
      vibrate('selection');
      break;
    case 'jump':
      runnerSounds.play('jump');
      vibrate('selection');
      break;
    case 'doubleJump':
      runnerSounds.play('doubleJump');
      vibrate('light');
      break;
    case 'slide':
      runnerSounds.play('slide');
      vibrate('selection');
      break;
    case 'spring':
      runnerSounds.play('spring');
      vibrate('light');
      break;
    case 'coin':
      // 자주 나므로 진동 없이 소리만
      runnerSounds.play('coin');
      break;
    case 'hit':
      runnerSounds.play('hit');
      vibrate('heavy');
      break;
    case 'clear':
      commonSounds.play('clear');
      vibrate('success');
      break;
    case 'fail':
      runnerSounds.play(event.reason === 'water' ? 'splash' : 'hit');
      commonSounds.play('fail');
      vibrate('error');
      break;
  }
}
