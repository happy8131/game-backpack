import type { TouchInput } from '../action/touch-input';

// 러너 조작 해석 (worklet, 2026-12-19 러너 개편 2): 화면 버튼 ◀ ▶ 누르고 있는 동안 걷기, ⤴ 누르면 점프, 💧 누르면 물풍선 던지기

export type RunnerAction = { walk: number; jump: boolean; throw: boolean };

export function readRunnerAction(touch: TouchInput): RunnerAction {
  'worklet';
  const walk = touch.right && !touch.left ? 1 : touch.left && !touch.right ? -1 : 0;
  return { walk, jump: touch.jumpPresses > 0, throw: touch.shootPresses > 0 };
}

// 준비 화면에서 시작하는 누름 (화면 누르기나 아무 버튼)
export function anyPress(touch: TouchInput): boolean {
  'worklet';
  return touch.presses > 0 || touch.jumpPresses > 0 || touch.shootPresses > 0 || touch.left || touch.right;
}
