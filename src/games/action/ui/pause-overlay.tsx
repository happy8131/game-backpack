import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/i18n';

import { ResultButton, ResultButtons, ResultOverlay } from '../../ui/result-overlay';

type PauseOverlayProps = {
  onResume: () => void;
  // 처음부터 다시 (없으면 버튼을 숨긴다)
  onRestart?: () => void;
  // 버튼 하나 더 (정글 모험의 🗺️ 지도)
  extra?: { label: string; onPress: () => void };
};

// 일시정지 화면 (액션 게임 공통): 게임 위에 겹쳐 뜨고, 계속하기 / 처음부터
export function PauseOverlay({ onResume, onRestart, extra }: PauseOverlayProps) {
  const { t } = useI18n();
  return (
    <ResultOverlay delayMs={0}>
      <ThemedText style={styles.icon}>⏸</ThemedText>
      <ThemedText type="subtitle">{t('action.paused')}</ThemedText>
      <ResultButtons>
        {extra && <ResultButton label={extra.label} onPress={extra.onPress} secondary />}
        {onRestart && <ResultButton label={t('action.restart')} onPress={onRestart} secondary />}
        <ResultButton label={t('action.resume')} onPress={onResume} />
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
