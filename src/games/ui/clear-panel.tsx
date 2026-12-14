import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { commonSounds } from '@/feedback';
import { useI18n } from '@/i18n';

import type { StarCount } from '../stages';
import { ResultButton, ResultButtons, ResultOverlay } from './result-overlay';

const FIRST_STAR_EXTRA_DELAY_MS = 350;
const STAR_INTERVAL_MS = 300;
const STAR_SLOTS = [1, 2, 3] as const;

type ClearPanelProps = {
  stars: StarCount;
  // 별 아래에 보여 줄 기록 (예: "시도 12회", "누른 횟수 7회 · 최소 5회")
  detail: string;
  onRestart: () => void;
  // 마지막 스테이지면 null
  onNextStage: (() => void) | null;
  // 판의 마지막 움직임을 본 뒤 패널이 나오도록 기다리는 시간
  delayMs?: number;
};

// 스테이지 클리어 축하 (스테이지 게임 공통): 별 1~3개가 차례로 튀어나오고, 다시 하기 / 다음 스테이지
export function ClearPanel({ stars, detail, onRestart, onNextStage, delayMs = 600 }: ClearPanelProps) {
  const { t } = useI18n();
  const firstStarDelayMs = delayMs + FIRST_STAR_EXTRA_DELAY_MS;

  // 별이 나올 때마다 소리를 낸다
  useEffect(() => {
    const timers = STAR_SLOTS.slice(0, stars).map((_, index) =>
      setTimeout(() => commonSounds.play('star'), firstStarDelayMs + index * STAR_INTERVAL_MS)
    );
    return () => timers.forEach(clearTimeout);
  }, [stars, firstStarDelayMs]);

  return (
    <ResultOverlay delayMs={delayMs}>
      <ThemedText type="subtitle">{t('stages.cleared')}</ThemedText>
      <View style={styles.stars} accessible accessibilityLabel={t('stages.starsLabel', { count: stars })}>
        {STAR_SLOTS.map((slot, index) =>
          slot <= stars ? (
            <Animated.Text
              key={slot}
              entering={ZoomIn.delay(firstStarDelayMs + index * STAR_INTERVAL_MS).springify()}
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
        {detail}
      </ThemedText>
      <ResultButtons>
        <ResultButton label={t('stages.restart')} onPress={onRestart} secondary={onNextStage !== null} />
        {onNextStage && <ResultButton label={t('stages.nextStage')} onPress={onNextStage} />}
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
