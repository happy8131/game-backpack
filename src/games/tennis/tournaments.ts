import type { StageDefinition } from '../stages';
import type { KnockoutRound } from './tournament-types';
import type { Opponent } from './world';

// 대회는 하나 (2026-12-22 사용자 결정: 여러 대회 대신 한 대회, 라운드가 올라갈수록 강해짐)
export type TournamentConfig = {
  // 선수 15명의 실력을 이 범위에서 고르게 뽑는다 (내 경기가 아닌 경기 결과에 쓴다)
  ratingMin: number;
  ratingMax: number;
};

// 별은 성적으로 정한다 (우승 3, 준우승 2, 4강 1). 이 표는 스테이지 공통 타입을 맞추려고만 둔다
const PLACEMENT_STARS = { threeStars: 1, twoStars: 2 };

// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다
export const TENNIS_TOURNAMENT: StageDefinition<TournamentConfig> = {
  id: 'open',
  config: { ratingMin: 0, ratingMax: 1 },
  stars: PLACEMENT_STARS,
};

// 내 경기 차례 (구독 잠금 판단용, 0부터): 예선 1~3경기 = 0~2, 8강 3, 4강 4, 결승 5.
// 사용자 결정 (2026-12-22): 8강까지 무료, 4강부터 구독 → catalog trialStages 4
export function myRoundIndex(round: KnockoutRound | null, groupMatchNumber: number): number {
  if (round === null) return groupMatchNumber - 1;
  return round === 'quarter' ? 3 : round === 'semi' ? 4 : 5;
}

// 내 상대 실력: 라운드마다 정한 값(예선 0.1 → 결승 0.9)에 상대 자신의 실력을 조금 섞는다
const ROUND_RATING = [0.1, 0.22, 0.34, 0.5, 0.7, 0.9];

export function myOpponentRating(roundIndex: number, playerRating: number): number {
  return ROUND_RATING[Math.max(0, Math.min(5, roundIndex))] * 0.8 + playerRating * 0.2;
}

// 실력(0~1) → 상대 능력. 봇 대전으로 잡은 표 (2026-12-21): 0 = 약함(120·0.65·0.32초), 1 = 최강(235·0.93·0.14초)
export function opponentForRating(rating: number): Opponent {
  const r = Math.max(0, Math.min(1, rating));
  return {
    speed: 120 + 115 * r,
    reaction: 0.32 - 0.18 * r,
    accuracy: 0.65 + 0.28 * r,
    power: 0.3 + 0.6 * r,
    aimWide: 0.3 + 0.6 * r,
  };
}
