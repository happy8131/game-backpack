import { useState } from 'react';

import { recordStageResult } from '../stage-progress';
import type { StarCount } from '../stages';
import { GAMES_PER_SET, SETS_TO_WIN, TENNIS_GAME_ID } from './match-config';
import { createTournament, findMyGroupMatch, MY_ID, ratingOf, redrawGroups, startGroups, type MyResult } from './tournament-groups';
import { findMyKnockoutMatch, finishMyGroupMatch, finishMyKnockoutMatch, rankForPlacement, starsForPlacement } from './tournament-knockout';
import { loadTournament, saveTournament } from './tournament-storage';
import type { KnockoutRound, TournamentMatch, TournamentState } from './tournament-types';
import { myOpponentRating, myRoundIndex, opponentForRating, TENNIS_TOURNAMENT } from './tournaments';
import type { MatchConfig } from './world';

// 지금 내가 칠 경기: 상대, 경기 설정, 라운드 이름
export type MyMatch = {
  opponentId: string;
  config: MatchConfig;
  // 예선이면 null (그때는 groupMatchNumber 1~3)
  round: KnockoutRound | null;
  groupMatchNumber: number;
  // 내 경기 차례 (0~5, 구독 잠금 판단용)
  roundIndex: number;
};

function makeMyMatch(state: TournamentState, match: TournamentMatch, round: KnockoutRound | null, groupMatchNumber: number): MyMatch {
  const opponentId = match.a === MY_ID ? match.b : match.a;
  const roundIndex = myRoundIndex(round, groupMatchNumber);
  return {
    opponentId,
    config: {
      // 라운드가 올라갈수록 강한 상대 (2026-12-22 사용자 결정)
      opponent: opponentForRating(myOpponentRating(roundIndex, ratingOf(state, opponentId))),
      gamesPerSet: GAMES_PER_SET,
      setsToWin: SETS_TO_WIN,
      // 매치 포인트 알림은 8강부터 (2026-12-21 사용자 결정)
      callMatchPoint: round !== null,
    },
    round,
    groupMatchNumber,
    roundIndex,
  };
}

export function getMyMatch(state: TournamentState): MyMatch | null {
  if (state.stage === 'groups') {
    const mine = findMyGroupMatch(state);
    return mine ? makeMyMatch(state, state.groupMatches[mine.group][mine.index], null, state.groupRound + 1) : null;
  }
  if (state.stage === 'knockout') {
    const round = state.knockoutRound;
    const matches = round === 'quarter' ? state.quarter : round === 'semi' ? state.semi : state.final;
    const match = matches[findMyKnockoutMatch(state)];
    return match ? makeMyMatch(state, match, round, 0) : null;
  }
  return null;
}

// 대회 진행 상태: 기기에 저장해서 앱을 다시 열어도 이어서 한다
export function useTournament() {
  const [state, setState] = useState<TournamentState | null>(() => loadTournament());

  const update = (next: TournamentState | null) => {
    setState(next);
    saveTournament(next);
  };

  const start = () => update(createTournament(TENNIS_TOURNAMENT.id, TENNIS_TOURNAMENT.config));
  const redraw = () => state && update(redrawGroups(state));
  const beginGroups = () => state && update(startGroups(state));

  // 내 경기가 끝나면 결과를 넣고 다른 경기를 치른다. 대회가 끝나면 성적으로 별을 기록한다 (4강 이상)
  const finishMatch = (result: MyResult) => {
    if (!state) return;
    const next = state.stage === 'groups' ? finishMyGroupMatch(state, result) : finishMyKnockoutMatch(state, result);
    if (next.stage === 'finished' && next.placement) {
      const stars = starsForPlacement(next.placement);
      if (stars > 0) {
        recordStageResult(TENNIS_GAME_ID, { stageId: next.tournamentId, stars: stars as StarCount, score: rankForPlacement(next.placement) });
      }
    }
    update(next);
  };

  return { state, start, redraw, beginGroups, finishMatch };
}
