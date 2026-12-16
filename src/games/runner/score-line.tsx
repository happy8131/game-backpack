import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

type ScoreLineProps = {
  score: number;
};

// 하트 줄 아래 상태 줄: 점수 (동전 +10, 부딪히면 -50)
export function ScoreLine({ score }: ScoreLineProps) {
  const { t } = useI18n();
  return (
    <View style={styles.row}>
      <ThemedText type="smallBold">{t('runner.score', { score })}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
  },
});
