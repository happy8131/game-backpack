import type { TouchInput } from '../action/touch-input';
import { SWIPE_DOWN_DISTANCE, TAP_WINDOW_SECONDS } from './physics';

// 러너 조작 해석 (worklet): 누르기 → 점프, 아래로 밀기 → 숙이기.
// 누르는 순간 바로 점프하면 밀기와 구분할 수 없어서, 손가락을 댄 뒤 아주 짧게(TAP_WINDOW_SECONDS) 기다린다.
// 그 사이 아래로 밀면 숙이기, 손가락을 떼거나 시간이 지나면 점프.

export type RunnerControlState = {
  // 점프를 기다리는 시간 (-1이면 기다리는 누름 없음)
  pending: number;
  // 이번 손가락이 아래로 민 거리, 이번 손가락으로 이미 숙였는지
  swipeY: number;
  swiped: boolean;
};

export type RunnerAction = 'jump' | 'slide' | null;

export function createControlState(): RunnerControlState {
  return { pending: -1, swipeY: 0, swiped: false };
}

export function readRunnerAction(control: RunnerControlState, touch: TouchInput, dt: number): RunnerAction {
  'worklet';
  if (touch.presses > 0) {
    // 앞 누름이 아직 기다리는 중이면 그 점프는 바로 낸다 (빠르게 두 번 누른 2단 점프)
    const previous = control.pending >= 0;
    control.pending = 0;
    control.swipeY = 0;
    control.swiped = false;
    if (previous) return 'jump';
  }
  if (touch.holding && !control.swiped) {
    control.swipeY += touch.dragY;
    if (control.swipeY >= SWIPE_DOWN_DISTANCE) {
      control.swiped = true;
      control.pending = -1;
      return 'slide';
    }
  }
  if (control.pending >= 0) {
    control.pending += dt;
    if (!touch.holding || control.pending >= TAP_WINDOW_SECONDS) {
      control.pending = -1;
      return 'jump';
    }
  }
  return null;
}
