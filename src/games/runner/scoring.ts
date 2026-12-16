import type { TreatKind } from './coins';
import type { Course } from './course';

// 러너 점수 (2026-12-17 결정): 간식마다 점수 — 사탕 +10, 체리 +20, 딸기 +30. 부딪히면 -50 (0 아래로는 내려가지 않음).
// 별은 그 코스의 간식을 모두 주웠을 때 점수 대비 비율 (../score-stars.ts)

export const TREAT_POINTS: Record<TreatKind, number> = {
  candy: 10,
  cherry: 20,
  berry: 30,
};
export const HIT_PENALTY = 50;

export function getRunnerBaseScore(course: Course): number {
  let total = 0;
  for (const coin of course.coins) total += TREAT_POINTS[coin.kind];
  return total;
}
