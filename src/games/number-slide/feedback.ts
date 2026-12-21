import { commonSounds, vibrate } from '@/feedback';

import { numberSlideSounds } from './sounds';

// 민 결과: 그냥 밀림 / 제자리 조각이 늘어남 / 다 맞춤
export type SlideOutcome = 'slid' | 'placed' | 'cleared';

export function getSlideOutcome(placedBefore: number, placedAfter: number, solved: boolean): SlideOutcome {
  if (solved) return 'cleared';
  return placedAfter > placedBefore ? 'placed' : 'slid';
}

export function playSlideFeedback(outcome: SlideOutcome): void {
  switch (outcome) {
    case 'slid':
      numberSlideSounds.play('slide');
      vibrate('selection');
      break;
    case 'placed':
      numberSlideSounds.play('placed');
      vibrate('light');
      break;
    case 'cleared':
      commonSounds.play('clear');
      vibrate('success');
      break;
  }
}
