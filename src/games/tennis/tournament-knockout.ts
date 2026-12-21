import { emptyMatch, groupStandings, MY_ID, settleMatch, applyMyResult, findMyGroupMatch, type MyResult } from './tournament-groups';
import { GROUP_LETTERS, type KnockoutRound, type Placement, type TournamentMatch, type TournamentState } from './tournament-types';

// 8강 대진 (같은 조는 결승에서만 다시 만남): A1-B2, C1-D2, B1-A2, D1-C2
const QUARTER_SEEDS: readonly (readonly [number, number, number, number])[] = [
  [0, 0, 1, 1],
  [2, 0, 3, 1],
  [1, 0, 0, 1],
  [3, 0, 2, 1],
];

function roundMatches(state: TournamentState, round: KnockoutRound): TournamentMatch[] {
  return round === 'quarter' ? state.quarter : round === 'semi' ? state.semi : state.final;
}

function withRound(state: TournamentState, round: KnockoutRound, matches: TournamentMatch[]): TournamentState {
  if (round === 'quarter') return { ...state, quarter: matches };
  if (round === 'semi') return { ...state, semi: matches };
  return { ...state, final: matches };
}

// 다음 라운드 경기: 앞 라운드 이긴 사람끼리 차례로 짝 (0-1, 2-3)
function nextRoundFrom(matches: readonly TournamentMatch[]): TournamentMatch[] {
  const result: TournamentMatch[] = [];
  for (let index = 0; index < matches.length; index += 2) result.push(emptyMatch(matches[index].winner ?? '', matches[index + 1].winner ?? ''));
  return result;
}

// 예선이 끝나면: 각 조 상위 2명으로 8강 대진. 내가 못 올라가면 나머지를 끝까지 치르고 예선 탈락
function finishGroups(state: TournamentState): TournamentState {
  const standings = state.groups.map((_, group) => groupStandings(state, group));
  const quarter = QUARTER_SEEDS.map(([groupA, rankA, groupB, rankB]) => emptyMatch(standings[groupA][rankA].id, standings[groupB][rankB].id));
  const quarterSeeds = QUARTER_SEEDS.map(([groupA, rankA, groupB, rankB]) => [
    `${GROUP_LETTERS[groupA]}${rankA + 1}`,
    `${GROUP_LETTERS[groupB]}${rankB + 1}`,
  ]);
  const next: TournamentState = { ...state, stage: 'knockout', quarter, quarterSeeds, semi: [], final: [], knockoutRound: 'quarter' };
  const qualified = quarter.some((match) => match.a === MY_ID || match.b === MY_ID);
  return qualified ? next : finishRest(next, 'group');
}

// 내가 떨어진 뒤 남은 경기를 모두 치르고 대회를 끝낸다
function finishRest(state: TournamentState, placement: Placement): TournamentState {
  let current = state;
  const rounds: KnockoutRound[] = ['quarter', 'semi', 'final'];
  for (let index = rounds.indexOf(current.knockoutRound); index < rounds.length; index++) {
    const round = rounds[index];
    const settled = roundMatches(current, round).map((match) => settleMatch(current, match));
    current = withRound(current, round, settled);
    if (round !== 'final') current = withRound(current, rounds[index + 1], nextRoundFrom(settled));
  }
  return { ...current, stage: 'finished', knockoutRound: 'final', placement };
}

// 예선 내 경기 결과를 넣고, 이번 라운드의 다른 경기를 모두 치른다. 3라운드가 끝나면 8강 대진
export function finishMyGroupMatch(state: TournamentState, result: MyResult): TournamentState {
  const mine = findMyGroupMatch(state);
  const round = state.groupRound;
  const groupMatches = state.groupMatches.map((matches, group) =>
    matches.map((match, index) => {
      if (Math.floor(index / 2) !== round) return match;
      if (mine && group === mine.group && index === mine.index) return applyMyResult(match, result);
      return settleMatch(state, match);
    })
  );
  const next: TournamentState = { ...state, groupMatches, groupRound: round + 1 };
  return next.groupRound >= 3 ? finishGroups(next) : next;
}

// 지금 토너먼트 라운드에서 내 경기 번호
export function findMyKnockoutMatch(state: TournamentState): number {
  if (state.stage !== 'knockout') return -1;
  return roundMatches(state, state.knockoutRound).findIndex((match) => !match.winner && (match.a === MY_ID || match.b === MY_ID));
}

const LOSS_PLACEMENT: Record<KnockoutRound, Placement> = { quarter: 'quarter', semi: 'semi', final: 'runnerUp' };

// 토너먼트 내 경기 결과를 넣고 이번 라운드 다른 경기를 치른다. 지면 남은 경기를 끝까지, 결승을 이기면 우승
export function finishMyKnockoutMatch(state: TournamentState, result: MyResult): TournamentState {
  const round = state.knockoutRound;
  const mine = findMyKnockoutMatch(state);
  const settled = roundMatches(state, round).map((match, index) =>
    index === mine ? applyMyResult(match, result) : settleMatch(state, match)
  );
  let next = withRound(state, round, settled);
  if (!result.won) {
    if (round === 'final') return { ...next, stage: 'finished', placement: 'runnerUp' };
    next = withRound(next, round === 'quarter' ? 'semi' : 'final', nextRoundFrom(settled));
    return finishRest({ ...next, knockoutRound: round === 'quarter' ? 'semi' : 'final' }, LOSS_PLACEMENT[round]);
  }
  if (round === 'final') return { ...next, stage: 'finished', placement: 'champion' };
  const following: KnockoutRound = round === 'quarter' ? 'semi' : 'final';
  return { ...withRound(next, following, nextRoundFrom(settled)), knockoutRound: following };
}

// 성적 → 별 (우승 3, 준우승 2, 4강 1, 그 밖 0)
export function starsForPlacement(placement: Placement): number {
  return placement === 'champion' ? 3 : placement === 'runnerUp' ? 2 : placement === 'semi' ? 1 : 0;
}

// 성적 → 순위 값 (작을수록 좋음, 기록 저장용)
export function rankForPlacement(placement: Placement): number {
  return { champion: 1, runnerUp: 2, semi: 4, quarter: 8, group: 16 }[placement];
}
