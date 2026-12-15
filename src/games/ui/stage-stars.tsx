import { StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { DEFAULT_MAX_STARS, type StarCount } from '../stages';

const STAR_COLOR = '#f5a623';

type StageStarsProps = { stars: StarCount | 0; size?: number; max?: number };

// 스테이지 탭에 붙는 작은 별 칸 (보통 3칸, 비행기 슈팅 5칸). 받은 별은 금색 ★, 못 받은 칸은 흐린 ☆
export function StageStars({ stars, size = 10, max = DEFAULT_MAX_STARS }: StageStarsProps) {
  const theme = useTheme();
  const slots = Array.from({ length: max }, (_, index) => index + 1);
  return (
    <Text style={[styles.row, { fontSize: size, lineHeight: size + 4 }]} accessible={false}>
      {slots.map((slot) => (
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
