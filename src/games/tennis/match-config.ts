import type { MatchConfig } from './world';

// 게임 id (catalog.ts와 같음)
export const TENNIS_GAME_ID = 'tennis';

// 연습 경기 상대 (19-2a): 보통 실력, 2게임 먼저 따기, 매치 포인트 알림. 대회·라운드별 상대는 19-2b (8강부터 알림).
// 컴퓨터 대전 결과 (2026-12-21): 빠르기 120·정확 0.65 = 약함, 165·0.78 = 보통, 200·0.86 = 강함, 235·0.93 = 최강
export const PRACTICE_MATCH: MatchConfig = {
  opponent: { speed: 165, reaction: 0.25, accuracy: 0.78, power: 0.5, aimWide: 0.5 },
  gamesToWin: 2,
  callMatchPoint: true,
};
