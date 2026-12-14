import { commonSounds, vibrate } from '@/feedback';

import { lightsOffSounds } from './sounds';

// 칸을 누른 결과: 켜진 불이 늘어남 / 줄었거나 같음 / 모두 꺼짐
export type PressOutcome = 'moreLights' | 'fewerLights' | 'cleared';

export function getPressOutcome(lightsBefore: number, lightsAfter: number): PressOutcome {
  if (lightsAfter === 0) return 'cleared';
  return lightsAfter > lightsBefore ? 'moreLights' : 'fewerLights';
}

// 누른 결과에 맞는 효과음과 진동
export function playPressFeedback(outcome: PressOutcome): void {
  switch (outcome) {
    case 'moreLights':
      lightsOffSounds.play('lightOn');
      vibrate('selection');
      break;
    case 'fewerLights':
      lightsOffSounds.play('lightOff');
      vibrate('light');
      break;
    case 'cleared':
      commonSounds.play('clear');
      vibrate('success');
      break;
  }
}
