import { Image, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { pointOnPath } from './map-walk';
import { JUNGLE_SPRITE_SOURCES } from './sprites';
import { PATH_STEPS, type MapPoint } from './worlds';

// 지도 위 두 주인공 말 (곰 + 날다람쥐). position(꺾임점 번호)을 따라 움직인다
const SIZE = 56;

export function MapHeroes({ path, position, width, height }: { path: readonly MapPoint[]; position: SharedValue<number>; width: number; height: number }) {
  const style = useAnimatedStyle(() => {
    const point = pointOnPath(path, position.get());
    // 걸을 때 통통 튄다
    const hop = Math.abs(Math.sin((position.get() / PATH_STEPS) * Math.PI * 3)) * 6;
    return { transform: [{ translateX: point.x * width - SIZE / 2 }, { translateY: point.y * height - SIZE + 6 - hop }] };
  });
  return (
    <Animated.View style={[styles.heroes, style]} pointerEvents="none">
      <Image source={JUNGLE_SPRITE_SOURCES['squirrel-idle']} resizeMode="contain" style={styles.squirrel} />
      <Image source={JUNGLE_SPRITE_SOURCES['bear-idle']} resizeMode="contain" style={styles.bear} />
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
    width: 30,
    height: 46,
  },
  squirrel: {
    width: 30,
    height: 38,
    marginRight: -6,
  },
});
