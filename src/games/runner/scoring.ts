import type { TreatKind } from './coins';
import type { Course } from './course';

// 러너 점수: 간식마다 점수 — 사탕 +50, 체리 +100, 딸기 +150 (2026-12-19 간식을 듬성듬성 줄이며 5배로). 쓰러지면 -100 (0 아래로는 내려가지 않음).
// 별은 그 코스의 간식을 모두 주웠을 때 점수 대비 비율 (../score-stars.ts)

export const TREAT_POINTS: Record<TreatKind, number> = {
  candy: 50,
  cherry: 100,
  berry: 150,
};
export const HIT_PENALTY = 100;

export function getRunnerBaseScore(course: Course): number {
  let total = 0;
  for (const coin of course.coins) total += TREAT_POINTS[coin.kind];
  return total;
}
