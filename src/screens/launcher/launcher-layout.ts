import type { GameInfo } from '@/games/types';

// 홈 화면 배치 (2026-12-18 사용자 결정): 맨 위 큰 추천 카드, 작은 카드 3개짜리 줄, 중간 큰 추천 카드, 나머지 작은 카드.
// 추천 카드 두 장은 액션 게임에서 날마다 돌아가며 고른다 (오늘 위에 나온 게임이 내일은 다른 게임)
export type LauncherSection =
  | { kind: 'featured'; game: GameInfo }
  | { kind: 'row'; games: GameInfo[] };

export const TILES_PER_ROW = 3;
// 맨 위 추천 카드 뒤, 중간 추천 카드 앞에 들어가는 작은 카드 줄 수
const ROWS_BEFORE_MIDDLE = 1;

const DAY_MS = 24 * 60 * 60 * 1000;

function chunk(games: GameInfo[]): GameInfo[][] {
  const rows: GameInfo[][] = [];
  for (let i = 0; i < games.length; i += TILES_PER_ROW) rows.push(games.slice(i, i + TILES_PER_ROW));
  return rows;
}

export function buildLauncherSections(games: GameInfo[], now: number): LauncherSection[] {
  // 큰 추천 카드는 퍼즐이 아닌 게임(액션 계열)에서 고른다
  const action = games.filter((game) => game.genre !== 'puzzle');
  const day = Math.floor(now / DAY_MS);
  const featured =
    action.length === 0
      ? []
      : [action[day % action.length], action[(day + 1) % action.length]].filter(
          (game, index, list) => list.indexOf(game) === index
        );
  const rows = chunk(games.filter((game) => !featured.includes(game)));

  const sections: LauncherSection[] = [];
  if (featured[0]) sections.push({ kind: 'featured', game: featured[0] });
  rows.slice(0, ROWS_BEFORE_MIDDLE).forEach((row) => sections.push({ kind: 'row', games: row }));
  if (featured[1]) sections.push({ kind: 'featured', game: featured[1] });
  rows.slice(ROWS_BEFORE_MIDDLE).forEach((row) => sections.push({ kind: 'row', games: row }));
  return sections;
}
