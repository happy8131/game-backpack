import { useState } from 'react';

import { useSoundSet } from '@/feedback';
import { useAccountName } from '@/hooks/use-account-name';
import { useI18n } from '@/i18n';

import { useStageSession } from '../stage-session';
import { ROUND_KEYS } from './bracket';
import { BracketView } from './bracket-view';
import { GroupDrawView } from './group-draw-view';
import { GroupStageView } from './group-stage-view';
import { PRACTICE_MATCH } from './match-config';
import { MatchView } from './match-view';
import { playerName } from './player-names';
import { tennisSounds } from './sounds';
import { TournamentList } from './tournament-list';
import { TournamentResultView } from './tournament-result-view';
import { getMyMatch, useTournament } from './use-tournament';
import type { MatchOutcome } from './use-tennis';

type View = 'list' | 'tournament' | 'match' | 'practice';

// 테니스 (19-2b 대회, 2026-12-22 한 대회로): 첫 화면 → 조 추첨 → 조별 예선(3경기) → 8강·4강·결승 → 결과.
// 다른 게임과 달리 위에 스테이지 탭이 없다 (2026-12-21 사용자 요청: 게임마다 특징)
export function TennisGame() {
  useSoundSet(tennisSounds);
  const { t } = useI18n();
  const session = useStageSession();
  const myName = useAccountName();
  const tournament = useTournament();
  const [view, setView] = useState<View>('list');
  const [matchKey, setMatchKey] = useState(0);
  const state = tournament.state;

  const start = () => {
    tournament.start();
    setView('tournament');
  };

  if (view === 'practice') {
    return <MatchView config={PRACTICE_MATCH} title={t('tennis.practice')} onDone={null} />;
  }

  if (view === 'list' || !state) {
    return <TournamentList current={state} onStart={start} onResume={() => setView('tournament')} onPractice={() => setView('practice')} />;
  }

  const myMatch = getMyMatch(state);

  if (view === 'match' && myMatch) {
    const roundLabel = myMatch.round ? t(ROUND_KEYS[myMatch.round]) : t('tennis.groupMatch', { round: myMatch.groupMatchNumber });
    // 경기가 끝나면 무료 사용자는 3경기에 한 번 광고를 본 뒤 대회 화면으로 (구독하면 없음)
    const done = (outcome: MatchOutcome) =>
      session.beforeNextStage(() => {
        tournament.finishMatch({
          won: outcome.won,
          mySets: outcome.meSets,
          theirSets: outcome.aiSets,
          myPoints: outcome.meTotal,
          theirPoints: outcome.aiTotal,
        });
        setView('tournament');
      });
    return (
      <MatchView
        key={matchKey}
        config={myMatch.config}
        title={t('tennis.matchTitle', { round: roundLabel, name: playerName(state, myMatch.opponentId, myName) })}
        onDone={done}
      />
    );
  }

  // 무료는 8강까지, 4강부터 구독 (2026-12-22 사용자 결정, catalog trialStages 4)
  const play = () => {
    if (myMatch && !session.canPlayStage(myMatch.roundIndex)) {
      session.showSubscribeGuide();
      return;
    }
    setMatchKey((key) => key + 1);
    setView('match');
  };

  if (state.stage === 'draw') {
    return <GroupDrawView state={state} myName={myName} onRedraw={tournament.redraw} onStart={tournament.beginGroups} />;
  }
  if (state.stage === 'groups') {
    return <GroupStageView state={state} myName={myName} myMatch={myMatch} onPlay={play} />;
  }
  if (state.stage === 'knockout') {
    return <BracketView state={state} myName={myName} myMatch={myMatch} onPlay={play} />;
  }
  return <TournamentResultView state={state} myName={myName} onRetry={start} onList={() => setView('list')} />;
}
