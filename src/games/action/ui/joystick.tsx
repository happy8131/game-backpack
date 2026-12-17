import { StyleSheet, View, type ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

type HorizontalJoystickProps = {
  accessibilityLabel: string;
  // 방향이 바뀔 때마다 (-1 왼쪽, 0 가운데, 1 오른쪽). UI 스레드 worklet
  onDirection: (direction: -1 | 0 | 1) => void;
  style?: ViewStyle;
};

// 손잡이가 움직일 수 있는 거리, 방향으로 치기 시작하는 거리
const KNOB_TRAVEL = 40;
const DEAD_ZONE = 10;

// 좌우 조이스틱 (액션 게임 공통): 판 어디든 손가락을 대고 오른쪽으로 밀면 오른쪽, 왼쪽으로 밀면 왼쪽.
// 손가락을 댄 자리가 가운데가 되고(떠 있는 조이스틱), 손잡이는 미는 만큼 따라가다 떼면 가운데로 돌아온다.
// 제스처가 따로라서 오른쪽 버튼(점프·쏘기)과 동시에 쓸 수 있다
export function HorizontalJoystick({ accessibilityLabel, onDirection, style }: HorizontalJoystickProps) {
  const offset = useSharedValue(0);
  const direction = useSharedValue(0);
  const active = useSharedValue(false);

  const setDirection = (next: -1 | 0 | 1) => {
    'worklet';
    if (direction.get() === next) return;
    direction.set(next);
    onDirection(next);
  };

  const gesture = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      active.set(true);
      offset.set(0);
    },
    onUpdate: (event) => {
      const moved = Math.max(-KNOB_TRAVEL, Math.min(KNOB_TRAVEL, event.translationX));
      offset.set(moved);
      setDirection(moved > DEAD_ZONE ? 1 : moved < -DEAD_ZONE ? -1 : 0);
    },
    onFinalize: () => {
      active.set(false);
      offset.set(withTiming(0, { duration: 90 }));
      setDirection(0);
    },
  });

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }, { scale: active.get() ? 1.08 : 1 }],
    opacity: active.get() ? 0.95 : 0.75,
  }));
  const leftArrowStyle = useAnimatedStyle(() => ({ opacity: offset.get() < -DEAD_ZONE ? 1 : 0.35 }));
  const rightArrowStyle = useAnimatedStyle(() => ({ opacity: offset.get() > DEAD_ZONE ? 1 : 0.35 }));

  return (
    <GestureDetector gesture={gesture}>
      <View accessible accessibilityRole="adjustable" accessibilityLabel={accessibilityLabel} style={[styles.track, style]}>
        <Animated.Text style={[styles.arrow, styles.arrowLeft, leftArrowStyle]}>◀</Animated.Text>
        <Animated.Text style={[styles.arrow, styles.arrowRight, rightArrowStyle]}>▶</Animated.Text>
        <Animated.View pointerEvents="none" style={[styles.knob, knobStyle]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 150,
    height: 64,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(120, 130, 150, 0.22)',
  },
  knob: {
    width: 50,
    height: 50,
    borderRadius: 999,
    backgroundColor: 'rgba(150, 165, 190, 0.85)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.7)',
  },
  arrow: {
    position: 'absolute',
    fontSize: 16,
    color: '#9aa4b5',
  },
  arrowLeft: {
    left: 12,
  },
  arrowRight: {
    right: 12,
  },
});
