import { StyleSheet, View, type ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';

type HoldButtonProps = {
  label: string;
  accessibilityLabel: string;
  // 손가락을 대는 순간 / 떼거나 취소되는 순간 (UI 스레드 worklet)
  onDown: () => void;
  onUp: () => void;
  style?: ViewStyle;
};

// 누르고 있는 동안을 아는 화면 버튼 (액션 게임 공통).
// 버튼마다 따로 제스처를 달아서, ← 를 누른 채로 점프 버튼을 같이 누를 수 있다 (손가락이 달라 서로 끊지 않음).
// 손가락을 대자마자 반응하도록 이동 거리 0에서 시작한다.
export function HoldButton({ label, accessibilityLabel, onDown, onUp, style }: HoldButtonProps) {
  const pressed = useSharedValue(false);
  const gesture = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      pressed.set(true);
      onDown();
    },
    onFinalize: () => {
      pressed.set(false);
      onUp();
    },
  });
  const pressedStyle = useAnimatedStyle(() => ({
    opacity: pressed.get() ? 0.55 : 1,
    transform: [{ scale: pressed.get() ? 0.94 : 1 }],
  }));
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        accessible
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[styles.button, style, pressedStyle]}>
        <View pointerEvents="none">
          <ThemedText type="subtitle" style={styles.label}>
            {label}
          </ThemedText>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: 'rgba(120, 130, 150, 0.28)',
  },
  label: {
    fontSize: 26,
    lineHeight: 32,
  },
});
