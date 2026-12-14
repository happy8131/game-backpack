import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { MARK_POP_MS, PLAYER_COLORS, WIN_CELL_STEP_MS, WIN_LINE_DRAW_MS } from './constants';
import type { Cell } from './logic';

type CellViewProps = {
  cell: Cell;
  // 이긴 줄에서 몇 번째 칸인지 (0~2). 이긴 줄이 아니면 null.
  winOrder: number | null;
  disabled: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

// 칸 하나: 놓으면 표시가 튀어나오고, 이긴 줄이면 선이 그어진 뒤 차례로 튀어 오른다
export function CellView({ cell, winOrder, disabled, accessibilityLabel, onPress }: CellViewProps) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const highlighted = winOrder !== null;

  useEffect(() => {
    if (winOrder === null) return;
    scale.set(
      withDelay(
        WIN_LINE_DRAW_MS + winOrder * WIN_CELL_STEP_MS,
        withSequence(withTiming(1.12, { duration: 120 }), withSpring(1, { damping: 8 }))
      )
    );
  }, [winOrder, scale]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Pressable
      onPress={onPress}
      disabled={cell !== null || disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={styles.wrapper}>
      <Animated.View
        style={[
          styles.cell,
          { backgroundColor: highlighted ? theme.backgroundSelected : theme.backgroundElement },
          animatedStyle,
        ]}>
        {cell && (
          <Animated.Text
            entering={ZoomIn.duration(MARK_POP_MS).springify()}
            style={[styles.mark, { color: PLAYER_COLORS[cell] }]}>
            {cell}
          </Animated.Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '33.333%',
    height: '33.333%',
    padding: Spacing.one,
  },
  cell: {
    flex: 1,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    fontSize: 56,
    lineHeight: 64,
    fontWeight: 800,
  },
});
