import { StyleSheet, View, type ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

type StickJoystickProps = {
  accessibilityLabel: string;
  // 손잡이가 움직일 때마다 (-1~1, 오른쪽·아래가 +, 떼면 0,0). UI 스레드 worklet
  onMove: (x: number, y: number) => void;
  style?: ViewStyle;
};

// 손잡이가 움직일 수 있는 거리, 움직임으로 치기 시작하는 거리
const KNOB_TRAVEL = 42;
const DEAD_ZONE = 6;

// 상하좌우 조이스틱 (액션 게임 공통, 2026-12-21 테니스): 손가락을 댄 자리가 가운데가 되고(떠 있는 조이스틱),
// 미는 방향과 세기(0~1)를 그대로 알려 준다. 제스처가 따로라서 오른쪽 버튼과 동시에 쓸 수 있다
export function StickJoystick({ accessibilityLabel, onMove, style }: StickJoystickProps) {
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const active = useSharedValue(false);

  const gesture = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      active.set(true);
      offsetX.set(0);
      offsetY.set(0);
    },
    onUpdate: (event) => {
      let x = event.translationX;
      let y = event.translationY;
      const length = Math.hypot(x, y);
      if (length > KNOB_TRAVEL) {
        x = (x / length) * KNOB_TRAVEL;
        y = (y / length) * KNOB_TRAVEL;
      }
      offsetX.set(x);
      offsetY.set(y);
      if (length < DEAD_ZONE) onMove(0, 0);
      else onMove(x / KNOB_TRAVEL, y / KNOB_TRAVEL);
    },
    onFinalize: () => {
      active.set(false);
      offsetX.set(withTiming(0, { duration: 90 }));
      offsetY.set(withTiming(0, { duration: 90 }));
      onMove(0, 0);
    },
  });

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offsetX.get() }, { translateY: offsetY.get() }, { scale: active.get() ? 1.08 : 1 }],
    opacity: active.get() ? 0.95 : 0.75,
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View accessible accessibilityRole="adjustable" accessibilityLabel={accessibilityLabel} style={[styles.pad, style]}>
        <Animated.View pointerEvents="none" style={[styles.knob, knobStyle]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  pad: {
    width: 128,
    height: 128,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(120, 130, 150, 0.22)',
  },
  knob: {
    width: 52,
    height: 52,
    borderRadius: 999,
    backgroundColor: 'rgba(150, 165, 190, 0.85)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.7)',
  },
});
