import type { RunnerConfig } from './stages';

// 코스 안 속도 변화: 시작 속도에서 결승선까지 ramp(예: 0.1 = 10%)만큼 고르게 빨라진다

// 달린 거리에 따른 속도 (worklet: 매 프레임 부른다)
export function speedAt(baseSpeed: number, ramp: number, courseLength: number, distance: number): number {
  'worklet';
  const progress = courseLength > 0 ? Math.min(1, Math.max(0, distance / courseLength)) : 0;
  return baseSpeed * (1 + ramp * progress);
}

// 결승선까지 config.seconds 초가 걸리도록 코스 길이를 정한다.
// 속도 v = v0(1 + r·d/L)일 때 걸리는 시간 = L·ln(1+r) / (v0·r)
export function courseLengthFor(config: RunnerConfig): number {
  const { speed, ramp, seconds } = config;
  if (ramp <= 0) return speed * seconds;
  return (seconds * speed * ramp) / Math.log(1 + ramp);
}
