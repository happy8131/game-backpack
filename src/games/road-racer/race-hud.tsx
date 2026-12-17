import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import { PauseButton } from '../action/ui/pause-button';

type RaceHudProps = {
  courseNumber: number;
  // 출발 뒤 흐른 시간 (초)
  time: number;
  // 지금 내 순위와 차 수
  rank: number;
  total: number;
  onPause: (() => void) | null;
};

// 캔버스 위 상태 줄: 코스 번호와 기록 시간 · 가운데 크게 지금 순위 · 일시정지 버튼
export function RaceHud({ courseNumber, time, rank, total, onPause }: RaceHudProps) {
  const { t } = useI18n();
  return (
    <View style={styles.row}>
      <View style={styles.side}>
        <ThemedText type="smallBold">{t('roadRacer.course', { number: courseNumber })}</ThemedText>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.time}>
          {t('roadRacer.time', { time: time.toFixed(1) })}
        </ThemedText>
      </View>
      <ThemedText type="subtitle" style={styles.rank} accessibilityLabel={t('roadRacer.rankLabel', { rank, total })}>
        {t('roadRacer.rank', { rank, total })}
      </ThemedText>
      <View style={[styles.side, styles.right]}>{onPause && <PauseButton onPress={onPause} />}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    minHeight: 40,
  },
  side: {
    flex: 1,
  },
  right: {
    alignItems: 'flex-end',
  },
  time: {
    fontVariant: ['tabular-nums'],
  },
  rank: {
    fontVariant: ['tabular-nums'],
  },
});
