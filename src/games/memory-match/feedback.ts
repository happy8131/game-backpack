import { commonSounds, vibrate } from '@/feedback';

import type { FlipOutcome } from './logic';
import { memoryMatchSounds } from './sounds';

// 카드를 뒤집은 결과에 맞는 효과음과 진동
export function playFlipFeedback(outcome: FlipOutcome): void {
  switch (outcome) {
    case 'opened':
      memoryMatchSounds.play('flip');
      vibrate('selection');
      break;
    case 'match':
      memoryMatchSounds.play('match');
      vibrate('light');
      break;
    case 'mismatch':
      memoryMatchSounds.play('mismatch');
      vibrate('warning');
      break;
    case 'cleared':
      commonSounds.play('clear');
      vibrate('success');
      break;
  }
}
