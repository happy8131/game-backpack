import { useI18n } from '@/i18n';

import { Bracket, ROUND_KEYS } from './bracket';
import { GroupResults } from './group-results';
import { NextMatchCard } from './next-match-card';
import { playerName } from './player-names';
import { TournamentButton, TournamentLayout, TournamentNote } from './tournament-layout';
import type { TournamentState } from './tournament-types';
import type { MyMatch } from './use-tournament';

// 토너먼트 화면 (사용자 그림 #36): 다음 내 경기, 대진표, "▷ 8강 진행", 아래에 조별 예선 결과
export function BracketView({
  state,
  myName,
  myMatch,
  onPlay,
}: {
  state: TournamentState;
  myName: string;
  myMatch: MyMatch | null;
  onPlay: () => void;
}) {
  const { t } = useI18n();
  const roundName = myMatch?.round ? t(ROUND_KEYS[myMatch.round]) : '';
  return (
    <TournamentLayout
      title={t('tennis.tournament.open')}
      detail={t('tennis.bracketTitle')}
      footer={myMatch && <TournamentButton label={t('tennis.playRound', { round: roundName })} onPress={onPlay} />}>
      {myMatch && (
        <NextMatchCard
          heading={`${t('tennis.nextMatch')} · ${roundName}`}
          myName={myName}
          opponentName={playerName(state, myMatch.opponentId, myName)}
        />
      )}
      <Bracket state={state} myName={myName} />
      <TournamentNote text={t('tennis.bracketNote')} />
      <GroupResults state={state} myName={myName} />
    </TournamentLayout>
  );
}
