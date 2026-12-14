import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { PLAYER_COLORS, WIN_LINE_DRAW_MS } from './constants';
import type { Player } from './logic';
import { getWinLineGeometry } from './win-line-geometry';

const THICKNESS = 10;

type WinLineProps = {
  line: readonly number[];
  winner: Player;
};

// 이긴 줄 위에 승자 색 선이 가운데에서 양 끝으로 그어진다 (보드 위에 겹쳐 그림, 누르기는 통과)
export function WinLine({ line, winner }: WinLineProps) {
  const geometry = getWinLineGeometry(line);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withTiming(1, { duration: WIN_LINE_DRAW_MS, easing: Easing.out(Easing.cubic) }));
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${geometry.angleDeg}deg` }, { scaleX: progress.get() }],
  }));

  return (
    <Animated.View
      style={[
        styles.line,
        {
          backgroundColor: PLAYER_COLORS[winner],
          width: `${geometry.length * 100}%`,
          left: `${(geometry.centerX - geometry.length / 2) * 100}%`,
          top: `${geometry.centerY * 100}%`,
        },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    height: THICKNESS,
    marginTop: -THICKNESS / 2,
    borderRadius: THICKNESS / 2,
    opacity: 0.85,
    pointerEvents: 'none',
  },
});
