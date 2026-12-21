import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';

import { GroupCard } from './group-card';
import { playerName } from './player-names';
import { groupStandings } from './tournament-groups';
import { GROUP_LETTERS, type TournamentState } from './tournament-types';

// 조별 예선 최종 순위 (토너먼트·결과 화면 아래): 상위 2명은 ▲
export function GroupResults({ state, myName }: { state: TournamentState; myName: string }) {
  const { t } = useI18n();
  if (state.groupMatches.length === 0) return null;
  return (
    <View style={styles.grid}>
      {state.groups.map((_, index) => (
        <GroupCard
          key={GROUP_LETTERS[index]}
          letter={GROUP_LETTERS[index]}
          ranked
          rows={groupStandings(state, index).map((row, rank) => ({
            id: row.id,
            name: playerName(state, row.id, myName),
            record: t('tennis.winLoss', { wins: row.wins, losses: row.losses }),
            advance: state.groupRound >= 3 && rank < 2,
          }))}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});
