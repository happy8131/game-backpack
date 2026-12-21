import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/i18n';

import { ResultButton, ResultButtons, ResultOverlay } from '../ui/result-overlay';

// 경기 결과: 승리·패배와 세트 수. 대회 경기는 "계속"(대회 화면으로), 연습 경기는 "다시 하기"
export function MatchResultPanel({
  won,
  meSets,
  aiSets,
  buttonLabel,
  onPress,
}: {
  won: boolean;
  meSets: number;
  aiSets: number;
  buttonLabel: string;
  onPress: () => void;
}) {
  const { t } = useI18n();
  return (
    <ResultOverlay delayMs={500}>
      <ThemedText type="subtitle">{won ? `🏆 ${t('tennis.win')}` : t('tennis.lose')}</ThemedText>
      <ThemedText type="smallBold" style={styles.detail}>
        {t('tennis.resultDetail', { me: meSets, ai: aiSets })}
      </ThemedText>
      <ResultButtons>
        <ResultButton label={buttonLabel} onPress={onPress} />
      </ResultButtons>
    </ResultOverlay>
  );
}

const styles = StyleSheet.create({
  detail: {
    textAlign: 'center',
  },
});
