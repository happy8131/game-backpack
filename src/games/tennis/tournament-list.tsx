import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/i18n';

import { useStageResults } from '../stage-progress';
import { TENNIS_GAME_ID } from './match-config';
import { TENNIS_UI_IMAGES } from './sprites';
import { TournamentButton, TournamentLayout, TournamentNote } from './tournament-layout';
import { TOURNAMENT_COLORS as C } from './tournament-theme';
import type { TournamentState } from './tournament-types';
import { TENNIS_TOURNAMENT } from './tournaments';

// 테니스 첫 화면: 대회 하나 (2026-12-22 사용자 결정), 진행 중이면 이어서 하기, 연습 경기
export function TournamentList({
  current,
  onStart,
  onResume,
  onPractice,
}: {
  current: TournamentState | null;
  onStart: () => void;
  onResume: () => void;
  onPractice: () => void;
}) {
  const { t } = useI18n();
  const results = useStageResults(TENNIS_GAME_ID);
  const best = results.get(TENNIS_TOURNAMENT.id)?.stars ?? 0;
  const inProgress = current && current.stage !== 'finished';

  return (
    <TournamentLayout
      title={t('games.tennis.title')}
      detail={t('tennis.tournament.open')}
      footer={
        <>
          <TournamentButton label={t('tennis.practiceButton')} onPress={onPractice} secondary />
          <TournamentButton label={inProgress ? `▶ ${t('tennis.resume')}` : `🏆 ${t('tennis.newTournament')}`} onPress={inProgress ? onResume : onStart} />
        </>
      }>
      <View style={styles.card}>
        {/* 그림은 틀(View) 안에 꽉 채운다: 아이폰에서 Image에 바로 크기를 주면 원본 크기로 커져 카드를 벗어났다 */}
        <View style={styles.banner}>
          <Image source={TENNIS_UI_IMAGES.banner} style={styles.bannerImage} resizeMode="cover" accessibilityIgnoresInvertColors />
        </View>
        <Text style={styles.name}>{t('tennis.tournament.open')}</Text>
        <Text style={styles.stars}>
          {'★'.repeat(best)}
          {'☆'.repeat(3 - best)}
        </Text>
        <Text style={styles.sub}>{best === 3 ? t('tennis.placement.champion') : best === 2 ? t('tennis.placement.runnerUp') : best === 1 ? t('tennis.placement.semi') : t('tennis.tournamentFormat')}</Text>
      </View>
      {inProgress && (
        <Pressable onPress={onStart} accessibilityRole="button" style={({ pressed }) => [styles.restart, pressed && styles.pressed]}>
          <Text style={styles.restartText}>🔀 {t('tennis.newTournament')}</Text>
        </Pressable>
      )}
      <TournamentNote text={t('tennis.drawNote')} />
      <TournamentNote text={t('tennis.setRule')} />
    </TournamentLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 12,
    paddingBottom: 20,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: C.accent,
    backgroundColor: C.card,
    overflow: 'hidden',
  },
  // 그림 틀 비율 (2026-12-23 아래 빈자리를 줄이려고 16:9 → 5:4로 세로를 늘림, 양옆은 조금 잘림.
  // 남는 자리만큼 늘리기는 아이폰에서 그림 원래 크기로 커져 화면을 넘쳐서 쓰지 않는다)
  banner: {
    alignSelf: 'stretch',
    aspectRatio: 5 / 4,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 6,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  name: {
    fontSize: 24,
    fontWeight: '900',
    color: C.text,
  },
  stars: {
    fontSize: 24,
    letterSpacing: 2,
    color: C.accent,
  },
  sub: {
    fontSize: 14,
    textAlign: 'center',
    color: C.muted,
  },
  restart: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  restartText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.muted,
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.6,
  },
});
