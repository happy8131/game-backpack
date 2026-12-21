import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

import type { BoardState } from './logic';
import { Tile } from './tile';

const BOARD_PADDING = Spacing.one;
const CLEAR_STEP_MS = 45;

type BoardViewProps = {
  board: BoardState;
  cleared: boolean;
  onPressTile: (index: number) => void;
};

// 숫자 판 (size × size 정사각형). 조각은 번호로 그려서, 칸이 바뀌면 그 조각이 미끄러져 간다
export function BoardView({ board, cleared, onPressTile }: BoardViewProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const [width, setWidth] = useState(0);
  const cell = width > 0 ? (width - BOARD_PADDING * 2) / board.size : 0;
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View style={[styles.board, { backgroundColor: theme.backgroundElement }]} onLayout={onLayout}>
      {cell > 0 &&
        board.tiles.map((value, index) => {
          if (value === 0) return null;
          const row = Math.floor(index / board.size);
          const col = index % board.size;
          return (
            <Tile
              key={value}
              value={value}
              x={BOARD_PADDING + col * cell}
              y={BOARD_PADDING + row * cell}
              size={cell}
              placed={value === index + 1}
              cleared={cleared}
              clearDelayMs={value * CLEAR_STEP_MS}
              accessibilityLabel={t('numberSlide.tileLabel', { value, row: row + 1, col: col + 1 })}
              onPress={() => onPressTile(index)}
            />
          );
        })}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: Spacing.three,
  },
});
