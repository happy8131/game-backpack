import type { StarCount } from './stages';

// 점수로 매기는 별 1~5개 (비행기 슈팅, 러너 공통).
// 그 스테이지의 기본 점수(만점 기준) 대비 비율로 정한다. 클리어만 하면 1개.
// 기준 (2026-12-16 결정): 95% 이상 5개, 85% 4개, 65% 3개, 45% 2개

export type ScoreStars = { five: number; four: number; three: number; two: number };

export const SCORE_STARS: ScoreStars = { five: 0.95, four: 0.85, three: 0.65, two: 0.45 };
export const SCORE_MAX_STARS = 5;

export function calculateScoreStars(score: number, baseScore: number, stars: ScoreStars): StarCount {
  const ratio = baseScore > 0 ? score / baseScore : 0;
  if (ratio >= stars.five) return 5;
  if (ratio >= stars.four) return 4;
  if (ratio >= stars.three) return 3;
  if (ratio >= stars.two) return 2;
  return 1;
}
