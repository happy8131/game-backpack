import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

type StatusBarProps = {
  stageNumber: number;
  minMoves: number;
  moves: number;
};

// 판 위 상태 줄: 스테이지 번호 · 최소 횟수(별 3개 목표) · 누른 횟수
export function StatusBar({ stageNumber, minMoves, moves }: StatusBarProps) {
  const { t } = useI18n();
  return (
    <View style={styles.status}>
      <ThemedText type="smallBold" style={styles.side}>
        {t('stages.stage', { number: stageNumber })}
      </ThemedText>
      <ThemedText
        type="smallBold"
        themeColor="textSecondary"
        accessibilityLabel={t('lightsOff.minMovesLabel', { count: minMoves })}>
        {`🎯 ${t('lightsOff.minMoves', { count: minMoves })}`}
      </ThemedText>
      <ThemedText type="smallBold" style={[styles.side, styles.right]}>
        {t('lightsOff.moves', { count: moves })}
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
  // 양쪽 칸을 같은 너비로 둬서 최소 횟수가 가운데에 오게 한다
  side: {
    flex: 1,
  },
  right: {
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
