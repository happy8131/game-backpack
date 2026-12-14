import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/i18n';

import { ResultButton, ResultButtons, ResultOverlay } from '../ui/result-overlay';

// 시간이 끝나는 순간의 판을 잠깐 보여 준 뒤 패널을 띄운다
const PANEL_DELAY_MS = 400;

// 시간 초과: 실패 안내와 다시 하기 (다음 스테이지는 열리지 않음)
export function TimeUpPanel({ onRestart }: { onRestart: () => void }) {
  const { t } = useI18n();
  return (
    <ResultOverlay delayMs={PANEL_DELAY_MS}>
      <ThemedText style={styles.icon}>⏰</ThemedText>
      <ThemedText type="subtitle">{t('memoryMatch.timeUp')}</ThemedText>
      <ThemedText type="default" themeColor="textSecondary">
        {t('memoryMatch.timeUpHint')}
      </ThemedText>
      <ResultButtons>
        <ResultButton label={t('memoryMatch.retry')} onPress={onRestart} />
      </ResultButtons>
    </ResultOverlay>
  );
}

const styles = StyleSheet.create({
  icon: {
    fontSize: 40,
    lineHeight: 52,
  },
});
