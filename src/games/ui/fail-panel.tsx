import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/i18n';

import { ResultButton, ResultButtons, ResultOverlay } from './result-overlay';

type FailPanelProps = {
  icon: string;
  title: string;
  hint: string;
  onRetry: () => void;
  // 버튼 글자 (없으면 "다시 도전")
  retryLabel?: string;
  // 실패한 순간의 화면을 잠깐 보여 준 뒤 패널을 띄운다
  delayMs?: number;
  // 다시 도전 옆 버튼 하나 더 (정글 모험의 🗺️ 지도)
  extra?: { label: string; onPress: () => void };
};

// 스테이지 실패 (스테이지 게임 공통): 안내와 다시 도전 (다음 스테이지는 열리지 않음)
export function FailPanel({ icon, title, hint, onRetry, retryLabel, delayMs = 400, extra }: FailPanelProps) {
  const { t } = useI18n();
  return (
    <ResultOverlay delayMs={delayMs}>
      <ThemedText style={styles.icon}>{icon}</ThemedText>
      <ThemedText type="subtitle">{title}</ThemedText>
      <ThemedText type="default" themeColor="textSecondary" style={styles.hint}>
        {hint}
      </ThemedText>
      <ResultButtons>
        {extra && <ResultButton label={extra.label} onPress={extra.onPress} secondary />}
        <ResultButton label={retryLabel ?? t('stages.retry')} onPress={onRetry} />
      </ResultButtons>
    </ResultOverlay>
  );
}

const styles = StyleSheet.create({
  icon: {
    fontSize: 40,
    lineHeight: 52,
  },
  hint: {
    textAlign: 'center',
  },
});
