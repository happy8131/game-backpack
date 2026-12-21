import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';

import { GroupCard } from './group-card';
import { NextMatchCard } from './next-match-card';
import { playerName } from './player-names';
import { groupStandings } from './tournament-groups';
import { TournamentButton, TournamentLayout, TournamentNote } from './tournament-layout';
import { GROUP_LETTERS, type TournamentState } from './tournament-types';
import type { MyMatch } from './use-tournament';

// 조별 예선 화면: 다음 내 경기, 4개 조 순위표(승패). 3경기가 끝나면 토너먼트 표로 넘어간다
export function GroupStageView({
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
  return (
    <TournamentLayout
      title={t('tennis.tournament.open')}
      detail={t('tennis.groupStage', { round: Math.min(3, state.groupRound + 1) })}
      footer={myMatch && <TournamentButton label={`🎾 ${t('tennis.playMatch')}`} onPress={onPlay} />}>
      {myMatch && (
        <NextMatchCard
          heading={`${t('tennis.nextMatch')} · ${t('tennis.groupMatch', { round: myMatch.groupMatchNumber })}`}
          myName={myName}
          opponentName={playerName(state, myMatch.opponentId, myName)}
        />
      )}
      <View style={styles.grid}>
        {state.groups.map((_, index) => (
          <GroupCard
            key={GROUP_LETTERS[index]}
            letter={GROUP_LETTERS[index]}
            ranked
            rows={groupStandings(state, index).map((row) => ({
              id: row.id,
              name: playerName(state, row.id, myName),
              record: t('tennis.winLoss', { wins: row.wins, losses: row.losses }),
            }))}
          />
        ))}
      </View>
      <TournamentNote text={t('tennis.drawNote')} />
    </TournamentLayout>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});
