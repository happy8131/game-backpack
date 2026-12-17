import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';

// 출발 전 큰 숫자 3, 2, 1과 "출발!": 바뀔 때마다 커졌다 줄어들며 나타난다 (터치를 막지 않음).
// key를 바꿔 새로 띄운다
export function CountdownBanner({ text }: { text: string }) {
  const scale = useSharedValue(1.6);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.set(withTiming(1, { duration: 250 }));
    opacity.set(withSequence(withTiming(1, { duration: 120 }), withTiming(0, { duration: 750 })));
  }, [scale, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get(), transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View pointerEvents="none" style={[styles.wrap, style]}>
      <ThemedText style={styles.text}>{text}</ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '32%',
    alignItems: 'center',
  },
  text: {
    fontSize: 64,
    lineHeight: 76,
    fontWeight: '800',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
});
