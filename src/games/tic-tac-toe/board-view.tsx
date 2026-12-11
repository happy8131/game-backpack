import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import { PLAYER_COLORS } from './constants';
import type { Board } from './logic';

type BoardViewProps = {
  board: Board;
  // 이긴 줄의 칸 번호 (강조 표시)
  winningLine: readonly number[];
  // 칸을 누를 수 없는 상태 (게임 끝, AI 차례)
  locked: boolean;
  onPressCell: (index: number) => void;
};

// 3x3 보드
export function BoardView({ board, winningLine, locked, onPressCell }: BoardViewProps) {
  const { t } = useI18n();
  return (
    <View style={styles.board}>
      {board.map((cell, index) => {
        const highlighted = winningLine.includes(index);
        return (
          <Pressable
            key={index}
            onPress={() => onPressCell(index)}
            disabled={cell !== null || locked}
            accessibilityRole="button"
            accessibilityLabel={t('ticTacToe.cellLabel', {
              row: Math.floor(index / 3) + 1,
              col: (index % 3) + 1,
              value: cell ?? t('ticTacToe.emptyCell'),
            })}
            style={styles.cellWrapper}>
            <ThemedView
              type={highlighted ? 'backgroundSelected' : 'backgroundElement'}
              style={styles.cell}>
              {cell && (
                <ThemedText style={[styles.mark, { color: PLAYER_COLORS[cell] }]}>{cell}</ThemedText>
              )}
            </ThemedView>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: '100%',
    aspectRatio: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cellWrapper: {
    width: '33.333%',
    height: '33.333%',
    padding: Spacing.one,
  },
  cell: {
    flex: 1,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    fontSize: 56,
    lineHeight: 64,
    fontWeight: 800,
  },
});
