import type { MatchConfig } from './world';

// 게임 id (catalog.ts와 같음)
export const TENNIS_GAME_ID = 'tennis';

// 모든 경기 3세트(2세트 먼저), 한 세트는 2게임 먼저 (2026-12-22 사용자 결정)
export const GAMES_PER_SET = 2;
export const SETS_TO_WIN = 2;

// 연습 경기 상대: 보통 실력, 매치 포인트 알림. 대회 상대는 라운드마다 강해진다 (use-tournament).
// 컴퓨터 대전 결과 (2026-12-21): 빠르기 120·정확 0.65 = 약함, 165·0.78 = 보통, 200·0.86 = 강함, 235·0.93 = 최강
export const PRACTICE_MATCH: MatchConfig = {
  opponent: { speed: 165, reaction: 0.25, accuracy: 0.78, power: 0.5, aimWide: 0.5 },
  gamesPerSet: GAMES_PER_SET,
  setsToWin: SETS_TO_WIN,
  callMatchPoint: true,
};
