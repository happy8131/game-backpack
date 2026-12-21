import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';

const SLIDE_MS = 110;
// 조각 색: 보통은 따뜻한 나무색, 제자리면 초록, 다 맞추면 차례로 반짝임
const TILE_COLOR = '#f4c27a';
const TILE_EDGE = '#c98a3a';
const PLACED_COLOR = '#8fd6a0';
const PLACED_EDGE = '#3f9a5a';
const TEXT_COLOR = '#4a2a06';

type TileProps = {
  value: number;
  // 지금 칸 위치 (왼쪽 위 기준, 화면 좌표)
  x: number;
  y: number;
  size: number;
  placed: boolean;
  cleared: boolean;
  // 다 맞춘 뒤 반짝이는 순서 (조각 번호 순)
  clearDelayMs: number;
  accessibilityLabel: string;
  onPress: () => void;
};

// 조각 하나: 칸이 바뀌면 미끄러지듯 움직인다
export function Tile({ value, x, y, size, placed, cleared, clearDelayMs, accessibilityLabel, onPress }: TileProps) {
  const left = useSharedValue(x);
  const top = useSharedValue(y);
  const scale = useSharedValue(1);

  useEffect(() => {
    left.set(withTiming(x, { duration: SLIDE_MS }));
    top.set(withTiming(y, { duration: SLIDE_MS }));
  }, [x, y, left, top]);

  useEffect(() => {
    if (!cleared) return;
    scale.set(withDelay(clearDelayMs, withSequence(withTiming(1.12, { duration: 140 }), withSpring(1, { damping: 8 }))));
  }, [cleared, clearDelayMs, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    left: left.get(),
    top: top.get(),
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Animated.View style={[styles.wrapper, { width: size, height: size }, animatedStyle]}>
      <Pressable
        onPress={onPress}
        disabled={cleared}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [
          styles.tile,
          { backgroundColor: placed ? PLACED_COLOR : TILE_COLOR, borderColor: placed ? PLACED_EDGE : TILE_EDGE },
          pressed && styles.pressed,
        ]}>
        <ThemedText style={[styles.label, { color: TEXT_COLOR, fontSize: size * 0.42, lineHeight: size * 0.52 }]}>
          {value}
        </ThemedText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    padding: 3,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 2,
    borderBottomWidth: 5,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    fontWeight: '800',
  },
});
