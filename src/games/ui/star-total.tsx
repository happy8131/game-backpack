import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

// 모은 별 합계 배지 (예: ⭐ 5/18)
export function StarTotal({ earned, max }: { earned: number; max: number }) {
  const { t } = useI18n();
  return (
    <ThemedView
      type="backgroundElement"
      style={styles.badge}
      accessible
      accessibilityLabel={t('stages.starTotalLabel', { earned, max })}>
      <ThemedText type="smallBold">{`⭐ ${earned}/${max}`}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    justifyContent: 'center',
  },
});
