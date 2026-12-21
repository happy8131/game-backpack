import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

type StatusBarProps = {
  stageNumber: number;
  target: number;
  moves: number;
};

// 판 위 상태 줄: 스테이지 번호 · 별 3개 목표 횟수 · 민 횟수
export function StatusBar({ stageNumber, target, moves }: StatusBarProps) {
  const { t } = useI18n();
  return (
    <View style={styles.status}>
      <ThemedText type="smallBold" style={styles.side}>
        {t('stages.stage', { number: stageNumber })}
      </ThemedText>
      <ThemedText type="smallBold" themeColor="textSecondary" accessibilityLabel={t('numberSlide.targetLabel', { count: target })}>
        {`🎯 ${t('numberSlide.target', { count: target })}`}
      </ThemedText>
      <ThemedText type="smallBold" style={[styles.side, styles.right]}>
        {t('numberSlide.moves', { count: moves })}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  status: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
  },
  side: {
    flex: 1,
  },
  right: {
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
