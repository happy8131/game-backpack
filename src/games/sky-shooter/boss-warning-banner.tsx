import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import { BOSS_WARNING_SECONDS } from './physics';

// 깜빡이는 한 번의 길이(ms)와 횟수: 경고 시간 동안 깜빡이고 사라진다
const BLINK_MS = 300;
const BLINKS = Math.floor((BOSS_WARNING_SECONDS * 1000) / (BLINK_MS * 2));

// 보스 등장 경고 글자: 화면 가운데 띠에 크게 깜빡이다 사라진다 (터치는 캔버스로 통과)
export function BossWarningBanner() {
  const { t } = useI18n();
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.set(
      withSequence(
        withRepeat(
          withSequence(withTiming(1, { duration: BLINK_MS }), withTiming(0.25, { duration: BLINK_MS })),
          BLINKS
        ),
        withTiming(0, { duration: BLINK_MS })
      )
    );
  }, [opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View style={[styles.band, style]}>
      <ThemedText type="subtitle" style={styles.text}>
        {t('skyShooter.warning')}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '38%',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    backgroundColor: 'rgba(160, 20, 30, 0.55)',
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#ff5d5d',
    pointerEvents: 'none',
  },
  text: {
    color: '#ffffff',
    fontWeight: 800,
    letterSpacing: 2,
    textAlign: 'center',
  },
});
