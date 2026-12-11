import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { commonSounds } from '@/feedback';
import { useI18n } from '@/i18n';

import type { StarCount } from '../stages';
import { ResultButton, ResultButtons, ResultOverlay } from './result-overlay';

// 마지막 카드가 뒤집히는 모습을 본 뒤 패널이 나오고, 이어서 별이 하나씩 나온다
const PANEL_DELAY_MS = 600;
const FIRST_STAR_DELAY_MS = PANEL_DELAY_MS + 350;
const STAR_INTERVAL_MS = 300;
const STAR_SLOTS = [1, 2, 3] as const;

type ClearPanelProps = {
  stars: StarCount;
  attempts: number;
  onRestart: () => void;
  // 마지막 스테이지면 null
  onNextStage: (() => void) | null;
};

// 클리어 축하: 별 1~3개가 차례로 튀어나오고, 다시 하기 / 다음 스테이지
export function ClearPanel({ stars, attempts, onRestart, onNextStage }: ClearPanelProps) {
  const { t } = useI18n();

  // 별이 나올 때마다 소리를 낸다
  useEffect(() => {
    const timers = STAR_SLOTS.slice(0, stars).map((_, index) =>
      setTimeout(() => commonSounds.play('star'), FIRST_STAR_DELAY_MS + index * STAR_INTERVAL_MS)
    );
    return () => timers.forEach(clearTimeout);
  }, [stars]);

  return (
    <ResultOverlay delayMs={PANEL_DELAY_MS}>
      <ThemedText type="subtitle">{t('memoryMatch.cleared')}</ThemedText>
      <View style={styles.stars} accessible accessibilityLabel={t('memoryMatch.starsLabel', { count: stars })}>
        {STAR_SLOTS.map((slot, index) =>
          slot <= stars ? (
            <Animated.Text
              key={slot}
              entering={ZoomIn.delay(FIRST_STAR_DELAY_MS + index * STAR_INTERVAL_MS).springify()}
              style={styles.star}>
              ⭐
            </Animated.Text>
          ) : (
            <ThemedText key={slot} style={[styles.star, styles.emptyStar]}>
              ⭐
            </ThemedText>
          )
        )}
      </View>
      <ThemedText type="default" themeColor="textSecondary">
        {t('memoryMatch.attempts', { count: attempts })}
      </ThemedText>
      <ResultButtons>
        <ResultButton label={t('memoryMatch.restart')} onPress={onRestart} secondary={onNextStage !== null} />
        {onNextStage && <ResultButton label={t('memoryMatch.nextStage')} onPress={onNextStage} />}
      </ResultButtons>
    </ResultOverlay>
  );
}

const styles = StyleSheet.create({
  stars: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  star: {
    fontSize: 40,
    lineHeight: 52,
  },
  emptyStar: {
    opacity: 0.2,
  },
});
