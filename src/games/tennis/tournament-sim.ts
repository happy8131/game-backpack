import { GAMES_PER_SET, SETS_TO_WIN } from './match-config';

// 내 경기가 아닌 경기 결과 정하기: 한 점씩 실력 차이로 확률을 정해 게임·듀스·세트 규칙대로 끝까지 친다
export type SimResult = { winnerA: boolean; setsA: number; setsB: number; pointsA: number; pointsB: number };

export function simulateMatch(ratingA: number, ratingB: number, random: () => number = Math.random): SimResult {
  const chanceA = Math.max(0.12, Math.min(0.88, 0.5 + (ratingA - ratingB) * 0.45));
  let setsA = 0;
  let setsB = 0;
  let pointsA = 0;
  let pointsB = 0;
  while (setsA < SETS_TO_WIN && setsB < SETS_TO_WIN) {
    let gamesA = 0;
    let gamesB = 0;
    while (gamesA < GAMES_PER_SET && gamesB < GAMES_PER_SET) {
      let a = 0;
      let b = 0;
      while (!((a >= 4 || b >= 4) && Math.abs(a - b) >= 2)) {
        if (random() < chanceA) a += 1;
        else b += 1;
      }
      pointsA += a;
      pointsB += b;
      if (a > b) gamesA += 1;
      else gamesB += 1;
    }
    if (gamesA > gamesB) setsA += 1;
    else setsB += 1;
  }
  return { winnerA: setsA > setsB, setsA, setsB, pointsA, pointsB };
}
