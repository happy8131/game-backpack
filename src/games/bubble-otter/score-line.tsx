import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

// 하트 줄 아래 상태 줄: 점수, 물대포가 남아 있으면 남은 발 수
export function ScoreLine({ score, cannonShots }: { score: number; cannonShots: number }) {
  const { t } = useI18n();
  return (
    <View style={styles.row}>
      <ThemedText type="smallBold">{t('bubbleOtter.score', { score })}</ThemedText>
      {cannonShots > 0 && (
        <ThemedText type="smallBold" style={styles.cannon}>
          {t('bubbleOtter.cannon', { count: cannonShots })}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two,
  },
  cannon: {
    color: '#2f8fd8',
  },
});
