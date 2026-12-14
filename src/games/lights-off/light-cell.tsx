import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';

const TOGGLE_DURATION_MS = 180;
// 불이 켜진 색과 빛 테두리
const LIGHT_ON_COLOR = '#ffd23f';
const LIGHT_ON_BORDER = '#fff3b0';
// 다 끈 뒤 물결처럼 퍼지는 축하 색
const CLEAR_COLOR = '#7ee2a8';

type LightCellProps = {
  on: boolean;
  // 꺼진 칸 색 (밝은/어두운 테마에 맞춤)
  offColor: string;
  // 다 끈 순간이면 true. clearDelayMs 뒤에 물결 효과가 지나간다.
  cleared: boolean;
  clearDelayMs: number;
  disabled: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

// 칸 하나: 켜짐/꺼짐 색이 부드럽게 바뀌고, 바뀔 때 살짝 눌렸다 튀어 오른다
export function LightCell({
  on,
  offColor,
  cleared,
  clearDelayMs,
  disabled,
  accessibilityLabel,
  onPress,
}: LightCellProps) {
  // 0: 꺼짐, 1: 켜짐
  const light = useSharedValue(on ? 1 : 0);
  // 이전에 그린 상태 (처음 그릴 때는 튀어 오르지 않게 비교용으로 둔다)
  const shownOn = useSharedValue(on);
  const scale = useSharedValue(1);
  // 0~1: 클리어 물결 색
  const celebrate = useSharedValue(0);

  useEffect(() => {
    light.set(withTiming(on ? 1 : 0, { duration: TOGGLE_DURATION_MS }));
    if (shownOn.get() === on) return;
    shownOn.set(on);
    scale.set(withSequence(withTiming(0.86, { duration: 70 }), withSpring(1, { damping: 9, stiffness: 260 })));
  }, [on, light, shownOn, scale]);

  useEffect(() => {
    if (!cleared) return;
    // 마지막 칸이 꺼지는 모습을 본 뒤, 누른 칸에서 가까운 칸부터 차례로 반짝인다
    celebrate.set(
      withDelay(clearDelayMs, withSequence(withTiming(1, { duration: 160 }), withTiming(0, { duration: 420 })))
    );
    scale.set(
      withDelay(clearDelayMs, withSequence(withTiming(1.12, { duration: 160 }), withSpring(1, { damping: 8 })))
    );
  }, [cleared, clearDelayMs, celebrate, scale]);

  const animatedStyle = useAnimatedStyle(() => {
    const base = interpolateColor(light.get(), [0, 1], [offColor, LIGHT_ON_COLOR]);
    return {
      backgroundColor: interpolateColor(celebrate.get(), [0, 1], [base, CLEAR_COLOR]),
      borderColor: interpolateColor(light.get(), [0, 1], ['transparent', LIGHT_ON_BORDER]),
      shadowOpacity: light.get() * 0.6,
      transform: [{ scale: scale.get() }],
    };
  });

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={styles.wrapper}>
      <Animated.View style={[styles.cell, animatedStyle]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  cell: {
    flex: 1,
    borderRadius: Spacing.two,
    borderWidth: 2,
    // 켜진 칸 주위로 은은한 빛 (iOS 그림자)
    shadowColor: LIGHT_ON_COLOR,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
});
