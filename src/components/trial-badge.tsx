import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';
import type { TrialStatus } from '@/utils/trial';

type TrialBadgeProps = {
  status: TrialStatus | null;
};

// 마지막 이틀(D-1, D-Day)은 결제 전환이 가까우므로 경고 색으로 표시한다
const URGENT_DAYS = 1;
const NORMAL_COLOR = '#3c87f7';
const URGENT_COLOR = '#e5484d';

// 런처 상단의 무료 체험 남은 일수 표시. 체험 중일 때만 보인다.
export function TrialBadge({ status }: TrialBadgeProps) {
  const { t } = useI18n();
  if (status?.kind !== 'active') return null;

  const urgent = status.daysLeft <= URGENT_DAYS;
  // 종료일 당일(남은 날 0)은 별도 문구
  const lastDay = status.daysLeft <= 0;
  const label = lastDay ? t('trial.badgeLastDay') : t('trial.badge', { days: status.daysLeft });

  return (
    <View
      style={[styles.badge, { backgroundColor: urgent ? URGENT_COLOR : NORMAL_COLOR }]}
      accessibilityRole="text"
      accessibilityLabel={
        lastDay ? t('trial.a11yLastDay') : t('trial.a11yDaysLeft', { days: status.daysLeft })
      }>
      <ThemedText type="smallBold" style={styles.text}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.three,
  },
  text: {
    color: '#ffffff',
  },
});
