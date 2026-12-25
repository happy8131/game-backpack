import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { pointOnPath } from './map-walk';
import type { MapPoint } from './worlds';

// 지도 위 두 주인공 말 (곰 + 날다람쥐, 이모지 임시 → 19-3d 그림). position(꺾임점 번호)을 따라 움직인다
const SIZE = 56;

export function MapHeroes({ path, position, width, height }: { path: readonly MapPoint[]; position: SharedValue<number>; width: number; height: number }) {
  const style = useAnimatedStyle(() => {
    const point = pointOnPath(path, position.get());
    // 걸을 때 통통 튄다
    const hop = Math.abs(Math.sin(position.get() * Math.PI * 3)) * 6;
    return { transform: [{ translateX: point.x * width - SIZE / 2 }, { translateY: point.y * height - SIZE + 6 - hop }] };
  });
  return (
    <Animated.View style={[styles.heroes, style]} pointerEvents="none">
      <Text style={styles.squirrel}>🐿️</Text>
      <Text style={styles.bear}>🐻</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  heroes: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: SIZE,
    height: SIZE,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  bear: {
    fontSize: 30,
  },
  squirrel: {
    fontSize: 20,
    marginRight: -6,
  },
});
