import { StyleSheet, View } from 'react-native';

import type { MapPoint } from './worlds';

// 지도 길 위 점선: 곡선을 따라 같은 간격으로 작은 점을 늘어놓는다
const DOT_GAP = 16;

export function MapPath({ path, width, height }: { path: readonly MapPoint[]; width: number; height: number }) {
  const dots: { x: number; y: number }[] = [];
  let walked = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const ax = path[i].x * width;
    const ay = path[i].y * height;
    const dx = path[i + 1].x * width - ax;
    const dy = path[i + 1].y * height - ay;
    const length = Math.hypot(dx, dy);
    // 앞 구간에서 남은 거리를 이어 재서 꺾이는 곳에서도 간격이 같다
    for (let at = DOT_GAP - walked; at <= length; at += DOT_GAP) dots.push({ x: ax + (dx * at) / length, y: ay + (dy * at) / length });
    walked = (walked + length) % DOT_GAP;
  }
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {dots.map((dot, index) => (
        <View key={index} style={[styles.dot, { left: dot.x - 4, top: dot.y - 3 }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    width: 8,
    height: 6,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: '#7a4a24',
    backgroundColor: '#fff0c8',
  },
});
