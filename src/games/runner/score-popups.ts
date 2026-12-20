import type { RunnerWorld } from './world';

// 점수 띄우기 (worklet, 2026-12-20 사용자 요청): 간식(사탕·과일)을 먹을 때와 번개 운동화로 장애물·몹을 부술 때 그 자리에 "+100"이 떠올랐다 사라진다.
// 위치는 코스 좌표라 화면과 함께 흐른다. 그리기는 draw-score-popups.ts

export type ScorePopup = {
  // 가운데 x(코스 좌표), 처음 높이(화면), 점수, 지난 시간
  x: number;
  y: number;
  value: number;
  age: number;
};

// 떠 있는 시간
export const POPUP_SECONDS = 0.8;
// 한 번에 떠 있는 최대 개수 (넘으면 오래된 것부터 지움)
const MAX_POPUPS = 8;

export function addScorePopup(world: RunnerWorld, x: number, y: number, value: number): void {
  'worklet';
  if (world.popups.length >= MAX_POPUPS) world.popups.shift();
  world.popups.push({ x, y, value, age: 0 });
}

export function updateScorePopups(world: RunnerWorld, dt: number): void {
  'worklet';
  if (world.popups.length === 0) return;
  const kept: ScorePopup[] = [];
  for (const popup of world.popups) {
    popup.age += dt;
    if (popup.age < POPUP_SECONDS) kept.push(popup);
  }
  world.popups = kept;
}
