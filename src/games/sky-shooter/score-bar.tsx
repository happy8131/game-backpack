import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

type ScoreBarProps = {
  score: number;
  retriesLeft: number;
};

// 하트 줄 아래 상태 줄: 왼쪽 점수, 오른쪽 남은 다시하기 횟수
export function ScoreBar({ score, retriesLeft }: ScoreBarProps) {
  const { t } = useI18n();
  return (
    <View style={styles.row}>
      <ThemedText type="smallBold">{t('skyShooter.score', { score })}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {t('skyShooter.retries', { count: retriesLeft })}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
  },
});
