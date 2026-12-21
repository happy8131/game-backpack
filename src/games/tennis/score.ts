import type { Score, Side } from './world';

// 한 게임: 4점 이상이고 2점 앞서면 그 게임을 딴다 (40:40 = 듀스, 그다음 한 점 = 어드밴티지)
export function gameWinner(score: Score): Side | null {
  'worklet';
  if (score.mePoints >= 4 && score.mePoints - score.aiPoints >= 2) return 'me';
  if (score.aiPoints >= 4 && score.aiPoints - score.mePoints >= 2) return 'ai';
  return null;
}

// 다음 한 점을 따면 경기를 이기는 쪽 (매치 포인트): 게임 포인트(3점 이상이고 앞섬) + 이 게임을 따면 세트, 그 세트면 경기
export function matchPointFor(score: Score, gamesPerSet: number, setsToWin: number): Side | null {
  'worklet';
  if (score.mePoints >= 3 && score.mePoints > score.aiPoints && score.meGames === gamesPerSet - 1 && score.meSets === setsToWin - 1) return 'me';
  if (score.aiPoints >= 3 && score.aiPoints > score.mePoints && score.aiGames === gamesPerSet - 1 && score.aiSets === setsToWin - 1) return 'ai';
  return null;
}

// 점수 부르기에 쓸 이름 (화면 글자는 use-tennis에서 번역한다)
export type PointCall =
  | { kind: 'points'; me: string; ai: string }
  | { kind: 'deuce' }
  | { kind: 'advantage'; side: Side };

const POINT_NAMES = ['0', '15', '30', '40'];

export function callPoints(mePoints: number, aiPoints: number): PointCall {
  if (mePoints >= 3 && aiPoints >= 3) {
    if (mePoints === aiPoints) return { kind: 'deuce' };
    return { kind: 'advantage', side: mePoints > aiPoints ? 'me' : 'ai' };
  }
  return { kind: 'points', me: POINT_NAMES[Math.min(mePoints, 3)], ai: POINT_NAMES[Math.min(aiPoints, 3)] };
}
