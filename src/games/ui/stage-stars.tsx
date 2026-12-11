import { StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import type { StarCount } from '../stages';

const STAR_COLOR = '#f5a623';
const SLOTS = [1, 2, 3] as const;

// 스테이지 탭에 붙는 작은 별 3칸 (받은 별은 금색 ★, 못 받은 칸은 흐린 ☆)
export function StageStars({ stars, size = 10 }: { stars: StarCount | 0; size?: number }) {
  const theme = useTheme();
  return (
    <Text style={[styles.row, { fontSize: size, lineHeight: size + 4 }]} accessible={false}>
      {SLOTS.map((slot) => (
        <Text key={slot} style={{ color: slot <= stars ? STAR_COLOR : theme.textSecondary }}>
          {slot <= stars ? '★' : '☆'}
        </Text>
      ))}
    </Text>
  );
}

const styles = StyleSheet.create({
  row: {
    letterSpacing: 1,
  },
});
