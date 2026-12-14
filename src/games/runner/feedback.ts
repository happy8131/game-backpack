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
    case 'hit':
      runnerSounds.play('hit');
      vibrate('heavy');
      break;
    case 'clear':
      commonSounds.play('clear');
      vibrate('success');
      break;
    case 'fail':
      runnerSounds.play('hit');
      commonSounds.play('fail');
      vibrate('error');
      break;
  }
}
