import { OPPONENT_NAMES } from './players-pool';
import { simulateMatch } from './tournament-sim';
import { TOURNAMENT_VERSION, type TournamentMatch, type TournamentPlayer, type TournamentState } from './tournament-types';
import type { TournamentConfig } from './tournaments';

export const MY_ID = 'me';
// 조 안의 라운드마다 경기 (조 안 자리 번호): 1라운드 0-1, 2-3 / 2라운드 0-2, 1-3 / 3라운드 0-3, 1-2
export const GROUP_ROUNDS: readonly (readonly [number, number])[][] = [
  [
    [0, 1],
    [2, 3],
  ],
  [
    [0, 2],
    [1, 3],
  ],
  [
    [0, 3],
    [1, 2],
  ],
];

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const pick = Math.floor(random() * (index + 1));
    [result[index], result[pick]] = [result[pick], result[index]];
  }
  return result;
}

// 16명을 무작위로 4명씩 4개 조에 나눈다 (사용자 결정: 무작위 추첨)
function drawGroups(players: readonly TournamentPlayer[], random: () => number): string[][] {
  const ids = shuffle(
    players.map((player) => player.id),
    random
  );
  return [0, 1, 2, 3].map((group) => ids.slice(group * 4, group * 4 + 4));
}

export function emptyMatch(a = '', b = ''): TournamentMatch {
  return { a, b, winner: null, setsA: 0, setsB: 0, pointsA: 0, pointsB: 0 };
}

// 새 대회: 상대 15명(이름 무작위, 실력은 대회 범위에서 고르게)과 나, 조 추첨까지
export function createTournament(tournamentId: string, config: TournamentConfig, random: () => number = Math.random): TournamentState {
  const names = shuffle(OPPONENT_NAMES, random).slice(0, 15);
  const step = (config.ratingMax - config.ratingMin) / 14;
  const players: TournamentPlayer[] = names.map((name, index) => ({
    id: `p${index}`,
    name,
    rating: Math.max(0, Math.min(1, config.ratingMin + step * index + (random() - 0.5) * step)),
  }));
  players.push({ id: MY_ID, name: '', rating: 0.5 });
  return {
    version: TOURNAMENT_VERSION,
    tournamentId,
    players,
    groups: drawGroups(players, random),
    stage: 'draw',
    groupMatches: [],
    groupRound: 0,
    quarter: [],
    semi: [],
    final: [],
    quarterSeeds: [],
    knockoutRound: 'quarter',
    placement: null,
  };
}

export function redrawGroups(state: TournamentState, random: () => number = Math.random): TournamentState {
  return { ...state, groups: drawGroups(state.players, random) };
}

// 예선 시작: 조마다 경기 6개를 라운드 순서대로 만든다
export function startGroups(state: TournamentState): TournamentState {
  const groupMatches = state.groups.map((group) =>
    GROUP_ROUNDS.flatMap((round) => round.map(([first, second]) => emptyMatch(group[first], group[second])))
  );
  return { ...state, stage: 'groups', groupMatches, groupRound: 0 };
}

export function ratingOf(state: TournamentState, id: string): number {
  return state.players.find((player) => player.id === id)?.rating ?? 0.5;
}

// 끝나지 않은 경기의 결과를 정한다 (내 경기는 실제로 친 결과를 넣는다)
export function settleMatch(state: TournamentState, match: TournamentMatch): TournamentMatch {
  if (match.winner) return match;
  const result = simulateMatch(ratingOf(state, match.a), ratingOf(state, match.b));
  return {
    ...match,
    winner: result.winnerA ? match.a : match.b,
    setsA: result.setsA,
    setsB: result.setsB,
    pointsA: result.pointsA,
    pointsB: result.pointsB,
  };
}

export type MyResult = { won: boolean; mySets: number; theirSets: number; myPoints: number; theirPoints: number };

// 내 경기 결과를 경기 칸에 넣는다 (내가 a든 b든)
export function applyMyResult(match: TournamentMatch, result: MyResult): TournamentMatch {
  const meFirst = match.a === MY_ID;
  const other = meFirst ? match.b : match.a;
  return {
    ...match,
    winner: result.won ? MY_ID : other,
    setsA: meFirst ? result.mySets : result.theirSets,
    setsB: meFirst ? result.theirSets : result.mySets,
    pointsA: meFirst ? result.myPoints : result.theirPoints,
    pointsB: meFirst ? result.theirPoints : result.myPoints,
  };
}

export type StandingRow = { id: string; wins: number; losses: number; setDiff: number; pointDiff: number };

// 조 순위: 승수 → 세트 득실 → 점수 득실 → 실력 (같으면)
export function groupStandings(state: TournamentState, groupIndex: number): StandingRow[] {
  const rows = new Map<string, StandingRow>(
    state.groups[groupIndex].map((id) => [id, { id, wins: 0, losses: 0, setDiff: 0, pointDiff: 0 }])
  );
  for (const match of state.groupMatches[groupIndex] ?? []) {
    if (!match.winner) continue;
    const a = rows.get(match.a);
    const b = rows.get(match.b);
    if (!a || !b) continue;
    if (match.winner === match.a) {
      a.wins += 1;
      b.losses += 1;
    } else {
      b.wins += 1;
      a.losses += 1;
    }
    a.setDiff += match.setsA - match.setsB;
    b.setDiff += match.setsB - match.setsA;
    a.pointDiff += match.pointsA - match.pointsB;
    b.pointDiff += match.pointsB - match.pointsA;
  }
  return [...rows.values()].sort(
    (x, y) =>
      y.wins - x.wins || y.setDiff - x.setDiff || y.pointDiff - x.pointDiff || ratingOf(state, y.id) - ratingOf(state, x.id)
  );
}

// 지금 예선 라운드에서 내 경기 (조 번호, 경기 번호)
export function findMyGroupMatch(state: TournamentState): { group: number; index: number } | null {
  if (state.stage !== 'groups' || state.groupRound >= GROUP_ROUNDS.length) return null;
  for (let group = 0; group < state.groupMatches.length; group++) {
    for (let slot = 0; slot < 2; slot++) {
      const index = state.groupRound * 2 + slot;
      const match = state.groupMatches[group][index];
      if (match && !match.winner && (match.a === MY_ID || match.b === MY_ID)) return { group, index };
    }
  }
  return null;
}
