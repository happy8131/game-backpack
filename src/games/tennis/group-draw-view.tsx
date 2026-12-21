import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';

import { GroupCard } from './group-card';
import { playerName } from './player-names';
import { TournamentButton, TournamentLayout, TournamentNote } from './tournament-layout';
import { GROUP_LETTERS, type TournamentState } from './tournament-types';

// 조 추첨 화면 (사용자 그림 #35): A~D조 4명씩, 다시 추첨, 예선 시작
export function GroupDrawView({
  state,
  myName,
  onRedraw,
  onStart,
}: {
  state: TournamentState;
  myName: string;
  onRedraw: () => void;
  onStart: () => void;
}) {
  const { t } = useI18n();
  return (
    <TournamentLayout
      title={t('tennis.tournament.open')}
      detail={t('tennis.drawTitle')}
      footer={
        <>
          <TournamentButton label={`🔀 ${t('tennis.redraw')}`} onPress={onRedraw} secondary />
          <TournamentButton label={t('tennis.startGroups')} onPress={onStart} />
        </>
      }>
      <View style={styles.grid}>
        {state.groups.map((group, index) => (
          <GroupCard
            key={GROUP_LETTERS[index]}
            letter={GROUP_LETTERS[index]}
            ranked={false}
            rows={group.map((id) => ({ id, name: playerName(state, id, myName) }))}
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
