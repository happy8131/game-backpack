import { StyleSheet, View } from 'react-native';

import type { MapPoint } from './worlds';

// 지도 길: 꺾임점 사이에 작은 점선 동그라미를 늘어놓는다 (참고 그림처럼)
const DOT_GAP = 16;

export function MapPath({ path, width, height, color }: { path: readonly MapPoint[]; width: number; height: number; color: string }) {
  const dots: { x: number; y: number }[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const ax = path[i].x * width;
    const ay = path[i].y * height;
    const bx = path[i + 1].x * width;
    const by = path[i + 1].y * height;
    const length = Math.hypot(bx - ax, by - ay);
    const count = Math.max(1, Math.round(length / DOT_GAP));
    for (let k = 1; k < count; k++) dots.push({ x: ax + ((bx - ax) * k) / count, y: ay + ((by - ay) * k) / count });
  }
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {dots.map((dot, index) => (
        <View key={index} style={[styles.dot, { left: dot.x - 4, top: dot.y - 4, backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(60, 35, 10, 0.55)',
  },
});
