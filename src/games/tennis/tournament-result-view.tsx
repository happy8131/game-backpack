import { Image, StyleSheet, Text, View } from 'react-native';

import { useI18n, type MessageKey } from '@/i18n';

import { Bracket } from './bracket';
import { GroupResults } from './group-results';
import { TENNIS_UI_IMAGES } from './sprites';
import { TournamentButton, TournamentLayout } from './tournament-layout';
import { starsForPlacement } from './tournament-knockout';
import { TOURNAMENT_COLORS as C } from './tournament-theme';
import type { Placement, TournamentState } from './tournament-types';

const PLACEMENT_KEYS: Record<Placement, MessageKey> = {
  champion: 'tennis.placement.champion',
  runnerUp: 'tennis.placement.runnerUp',
  semi: 'tennis.placement.semi',
  quarter: 'tennis.placement.quarter',
  group: 'tennis.placement.group',
};

// 대회가 끝난 화면: 내 성적과 별, 끝까지 치른 대진표. 다시 도전(새 추첨) 또는 첫 화면
export function TournamentResultView({
  state,
  myName,
  onRetry,
  onList,
}: {
  state: TournamentState;
  myName: string;
  onRetry: () => void;
  onList: () => void;
}) {
  const { t } = useI18n();
  const placement = state.placement ?? 'group';
  const stars = starsForPlacement(placement);
  const champion = placement === 'champion';
  return (
    <TournamentLayout
      title={t('tennis.tournament.open')}
      detail={t(PLACEMENT_KEYS[placement])}
      footer={
        <>
          <TournamentButton label={t('tennis.backToList')} onPress={onList} secondary />
          <TournamentButton label={t('tennis.retryTournament')} onPress={onRetry} />
        </>
      }>
      <View style={[styles.card, champion && styles.championCard]}>
        <Image source={TENNIS_UI_IMAGES.trophy} style={[styles.trophy, !champion && styles.dimTrophy]} resizeMode="contain" accessibilityIgnoresInvertColors />
        <Text style={styles.placement}>{t(PLACEMENT_KEYS[placement])}</Text>
        <Text style={styles.stars}>
          {'★'.repeat(stars)}
          {'☆'.repeat(3 - stars)}
        </Text>
      </View>
      <Bracket state={state} myName={myName} />
      <GroupResults state={state} myName={myName} />
    </TournamentLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: 4,
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    backgroundColor: C.card,
  },
  championCard: {
    borderWidth: 2,
    borderColor: C.me,
  },
  trophy: {
    width: 84,
    height: 112,
  },
  // 우승이 아니면 트로피를 흐리게
  dimTrophy: {
    opacity: 0.35,
  },
  placement: {
    fontSize: 26,
    fontWeight: '900',
    color: C.text,
  },
  stars: {
    fontSize: 24,
    letterSpacing: 2,
    color: C.accent,
  },
});
