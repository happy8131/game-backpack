import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

// 남은 시간이 이 값 이하이면 빨간색으로 알린다
const WARNING_SECONDS = 10;
const WARNING_COLOR = '#e5484d';

type StatusBarProps = {
  stageNumber: number;
  remainingSeconds: number;
  attempts: number;
};

// 판 위 상태 줄: 스테이지 번호 · 남은 시간 · 시도 횟수
export function StatusBar({ stageNumber, remainingSeconds, attempts }: StatusBarProps) {
  const { t } = useI18n();
  const warning = remainingSeconds <= WARNING_SECONDS;
  return (
    <View style={styles.status}>
      <ThemedText type="smallBold" style={styles.side}>
        {t('memoryMatch.stage', { number: stageNumber })}
      </ThemedText>
      <ThemedText
        type="smallBold"
        style={[styles.time, warning && { color: WARNING_COLOR }]}
        accessibilityLabel={t('memoryMatch.timeLeftLabel', { seconds: remainingSeconds })}>
        {`⏱ ${t('memoryMatch.timeLeft', { seconds: remainingSeconds })}`}
      </ThemedText>
      <ThemedText type="smallBold" themeColor="textSecondary" style={[styles.side, styles.right]}>
        {t('memoryMatch.attempts', { count: attempts })}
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
  // 양쪽 칸을 같은 너비로 둬서 남은 시간이 가운데에 오게 한다
  side: {
    flex: 1,
  },
  right: {
    textAlign: 'right',
  },
  time: {
    fontVariant: ['tabular-nums'],
  },
});
