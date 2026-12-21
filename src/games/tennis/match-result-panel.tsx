import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/i18n';

import { ResultButton, ResultButtons, ResultOverlay } from '../ui/result-overlay';

// 경기 결과 (19-2a 연습 경기): 승리·패배, 게임 수, 다시 하기. 대회 화면은 19-2b
export function MatchResultPanel({
  won,
  meGames,
  aiGames,
  onRestart,
}: {
  won: boolean;
  meGames: number;
  aiGames: number;
  onRestart: () => void;
}) {
  const { t } = useI18n();
  return (
    <ResultOverlay delayMs={500}>
      <ThemedText type="subtitle">{won ? `🏆 ${t('tennis.win')}` : t('tennis.lose')}</ThemedText>
      <ThemedText type="smallBold" style={styles.detail}>
        {t('tennis.resultDetail', { me: meGames, ai: aiGames })}
      </ThemedText>
      <ResultButtons>
        <ResultButton label={t('stages.restart')} onPress={onRestart} />
      </ResultButtons>
    </ResultOverlay>
  );
}

const styles = StyleSheet.create({
  detail: {
    textAlign: 'center',
  },
});
