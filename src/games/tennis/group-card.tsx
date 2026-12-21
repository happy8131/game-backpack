import { StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/i18n';

import { PlayerName } from './player-name';
import { MY_ID } from './tournament-groups';
import { TOURNAMENT_COLORS as C } from './tournament-theme';

export type GroupCardRow = { id: string; name: string; record?: string; advance?: boolean };

// 조 하나 (조 추첨·조별 예선 화면): 머리에 "A조", 아래 4명. 순위표면 오른쪽에 승패, 8강 자리는 ▲
export function GroupCard({ letter, rows, ranked }: { letter: string; rows: GroupCardRow[]; ranked: boolean }) {
  const { t } = useI18n();
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('tennis.group', { letter })}</Text>
      {rows.map((row, index) => {
        const mine = row.id === MY_ID;
        return (
          <View key={row.id} style={[styles.row, mine && styles.mineRow]}>
            {ranked && <Text style={[styles.rank, row.advance && styles.advance]}>{row.advance ? '▲' : index + 1}</Text>}
            <PlayerName name={row.name} mine={mine} />
            {row.record !== undefined && <Text style={styles.record}>{row.record}</Text>}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: 10,
    gap: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.cardBorder,
    backgroundColor: C.card,
  },
  title: {
    fontSize: 15,
    fontWeight: '900',
    color: C.accent,
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 4,
    paddingVertical: 3,
    borderRadius: 6,
  },
  mineRow: {
    backgroundColor: C.meBackground,
  },
  rank: {
    width: 14,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
    color: C.muted,
  },
  advance: {
    color: C.win,
  },
  record: {
    marginLeft: 'auto',
    fontSize: 12,
    fontWeight: '700',
    color: C.muted,
  },
});
