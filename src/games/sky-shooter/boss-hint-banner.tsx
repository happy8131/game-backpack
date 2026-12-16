import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

// 보스 공략 안내 (모함형 "포대를 먼저 부수세요"): 보스 아래쪽 띠에 잠깐 떴다가 사라진다 (터치는 캔버스로 통과)
const FADE_MS = 200;
const HOLD_MS = 2400;

export function BossHintBanner({ text }: { text: string }) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.set(
      withSequence(
        withTiming(1, { duration: FADE_MS }),
        withTiming(1, { duration: HOLD_MS }),
        withTiming(0, { duration: FADE_MS * 2 })
      )
    );
  }, [opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View style={[styles.band, style]}>
      <ThemedText type="default" style={styles.text}>
        {text}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '42%',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    backgroundColor: 'rgba(20, 80, 130, 0.7)',
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#8fe0ff',
    pointerEvents: 'none',
  },
  text: {
    color: '#ffffff',
    fontWeight: 700,
    textAlign: 'center',
  },
});
