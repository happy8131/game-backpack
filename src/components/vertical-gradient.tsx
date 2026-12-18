import { StyleSheet, View } from 'react-native';

// 위에서 아래로 두 색이 이어지는 배경. 그라데이션 라이브러리 없이 얇은 띠를 여러 장 쌓아 만든다
const BANDS = 32;

function mix(from: string, to: string, ratio: number): string {
  const a = parseInt(from.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const channel = (shift: number) => {
    const start = (a >> shift) & 255;
    const end = (b >> shift) & 255;
    return Math.round(start + (end - start) * ratio);
  };
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}

// 색은 '#rrggbb' 형식
export function VerticalGradient({ top, bottom }: { top: string; bottom: string }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: BANDS }, (_, index) => (
        <View key={index} style={[styles.band, { backgroundColor: mix(top, bottom, index / (BANDS - 1)) }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    flex: 1,
  },
});
