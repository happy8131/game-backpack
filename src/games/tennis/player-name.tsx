import { StyleSheet, Text, type TextStyle } from 'react-native';

import { TOURNAMENT_COLORS as C } from './tournament-theme';

// 선수 이름 한 줄 (내 이름은 금색 굵게). 길면 끝을 줄인다
export function PlayerName({ name, mine, style }: { name: string; mine: boolean; style?: TextStyle }) {
  return (
    <Text numberOfLines={1} style={[styles.name, mine && styles.mine, style]}>
      {name}
    </Text>
  );
}

const styles = StyleSheet.create({
  name: {
    flexShrink: 1,
    fontSize: 13,
    lineHeight: 18,
    color: C.text,
  },
  mine: {
    fontWeight: '900',
    color: C.me,
  },
});
