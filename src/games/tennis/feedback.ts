import { commonSounds, vibrate } from '@/feedback';

import { tennisSounds } from './sounds';
import type { TennisEvent } from './world';

// 경기 사건에 맞는 효과음과 진동
export function playTennisFeedback(event: TennisEvent): void {
  switch (event.type) {
    case 'hit':
      tennisSounds.play('hit');
      if (event.side === 'me') vibrate('light');
      break;
    case 'bounce':
      tennisSounds.play('bounce');
      break;
    case 'net':
      tennisSounds.play('net');
      break;
    case 'point':
      tennisSounds.play(event.winner === 'me' ? 'pointWon' : 'pointLost');
      if (event.winner === 'ai') vibrate('medium');
      break;
    case 'matchEnd':
      commonSounds.play(event.won ? 'clear' : 'fail');
      vibrate(event.won ? 'success' : 'heavy');
      break;
    case 'serveTurn':
      if (event.matchPoint) {
        tennisSounds.play('matchPoint');
        vibrate('medium');
      }
      break;
  }
}
