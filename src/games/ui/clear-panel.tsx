import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { commonSounds } from '@/feedback';
import { useI18n } from '@/i18n';

import { useStageSession } from '../stage-session';
import { DEFAULT_MAX_STARS, type StarCount } from '../stages';
import { ResultButton, ResultButtons, ResultOverlay } from './result-overlay';

const FIRST_STAR_EXTRA_DELAY_MS = 350;
const STAR_INTERVAL_MS = 300;
// 별이 5칸이면 한 줄에 들어가게 조금 작게
const STAR_SIZE = { normal: 40, small: 32 } as const;

type ClearPanelProps = {
  stars: StarCount;
  // 별 아래에 보여 줄 기록 (예: "시도 12회", "누른 횟수 7회 · 최소 5회")
  detail: string;
  onRestart: () => void;
  // 마지막 스테이지면 null
  onNextStage: (() => void) | null;
  // 판의 마지막 움직임을 본 뒤 패널이 나오도록 기다리는 시간
  delayMs?: number;
  // 별 칸 수 (보통 3, 비행기 슈팅 5)
  maxStars?: number;
};

// 스테이지 클리어 축하 (스테이지 게임 공통): 별이 차례로 튀어나오고, 다시 하기 / 다음 스테이지
export function ClearPanel({
  stars,
  detail,
  onRestart,
  onNextStage,
  delayMs = 600,
  maxStars = DEFAULT_MAX_STARS,
}: ClearPanelProps) {
  const { t } = useI18n();
  // 다음 스테이지로 갈 때 광고 차례인지 공통 화면이 본다
  const session = useStageSession();
  const firstStarDelayMs = delayMs + FIRST_STAR_EXTRA_DELAY_MS;
  const slots = Array.from({ length: maxStars }, (_, index) => index + 1);
  const size = maxStars > DEFAULT_MAX_STARS ? STAR_SIZE.small : STAR_SIZE.normal;
  const starStyle = { fontSize: size, lineHeight: size + 12 };

  // 별이 나올 때마다 소리를 낸다
  useEffect(() => {
    const timers = Array.from({ length: stars }, (_, index) =>
      setTimeout(() => commonSounds.play('star'), firstStarDelayMs + index * STAR_INTERVAL_MS)
    );
    return () => timers.forEach(clearTimeout);
  }, [stars, firstStarDelayMs]);

  return (
    <ResultOverlay delayMs={delayMs}>
      <ThemedText type="subtitle">{t('stages.cleared')}</ThemedText>
      <View
        style={styles.stars}
        accessible
        accessibilityLabel={
          maxStars === DEFAULT_MAX_STARS
            ? t('stages.starsLabel', { count: stars })
            : t('stages.starsOutOf', { count: stars, max: maxStars })
        }>
        {slots.map((slot, index) =>
          slot <= stars ? (
            <Animated.Text
              key={slot}
              entering={ZoomIn.delay(firstStarDelayMs + index * STAR_INTERVAL_MS).springify()}
              style={starStyle}>
              ⭐
            </Animated.Text>
          ) : (
            <ThemedText key={slot} style={[starStyle, styles.emptyStar]}>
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
        {onNextStage && <ResultButton label={t('stages.nextStage')} onPress={() => session.beforeNextStage(onNextStage)} />}
      </ResultButtons>
    </ResultOverlay>
  );
}

const styles = StyleSheet.create({
  stars: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  emptyStar: {
    opacity: 0.2,
  },
});
