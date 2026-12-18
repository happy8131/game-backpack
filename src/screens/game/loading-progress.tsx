import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

type LoadingProgressProps = {
  // 막대가 다 차는 데 걸리는 시간
  durationMs: number;
  color: string;
};

// 로딩 진행 막대: 정해진 시간 동안 왼쪽부터 채워진다 (처음엔 빠르고 끝에서 느려짐)
export function LoadingProgress({ durationMs, color }: LoadingProgressProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withTiming(1, { duration: durationMs, easing: Easing.out(Easing.quad) }));
  }, [progress, durationMs]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, { backgroundColor: color }, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '75%',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  fill: {
    height: '100%',
    borderRadius: 6,
  },
});
