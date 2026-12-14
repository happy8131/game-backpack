import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

import { LightCell } from './light-cell';
import type { BoardState } from './logic';

// 클리어 물결: 마지막 칸이 꺼지는 모습을 보는 시간, 한 칸 멀어질 때마다 늦어지는 시간
const CLEAR_START_DELAY_MS = 200;
const CLEAR_STEP_DELAY_MS = 70;

type BoardViewProps = {
  board: BoardState;
  cleared: boolean;
  onPressCell: (index: number) => void;
};

// 마지막으로 누른 칸에서 떨어진 거리 (가로 + 세로 칸 수)
function distanceFrom(size: number, from: number | null, index: number): number {
  if (from === null) return 0;
  return (
    Math.abs(Math.floor(from / size) - Math.floor(index / size)) + Math.abs((from % size) - (index % size))
  );
}

// 불 판 (size x size 정사각형)
export function BoardView({ board, cleared, onPressCell }: BoardViewProps) {
  const theme = useTheme();
  const { t } = useI18n();
  const cellWidth = `${100 / board.size}%` as const;

  return (
    <View style={[styles.board, { backgroundColor: theme.backgroundElement }]}>
      {board.lights.map((on, index) => (
        <View key={index} style={[styles.cell, { width: cellWidth }]}>
          <LightCell
            on={on}
            offColor={theme.backgroundSelected}
            cleared={cleared}
            clearDelayMs={CLEAR_START_DELAY_MS + distanceFrom(board.size, board.lastPressed, index) * CLEAR_STEP_DELAY_MS}
            disabled={cleared}
            onPress={() => onPressCell(index)}
            accessibilityLabel={t('lightsOff.cellLabel', {
              row: Math.floor(index / board.size) + 1,
              col: (index % board.size) + 1,
              value: t(on ? 'lightsOff.lightOn' : 'lightsOff.lightOff'),
            })}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: '100%',
    aspectRatio: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: Spacing.one,
    borderRadius: Spacing.three,
  },
  cell: {
    aspectRatio: 1,
    padding: Spacing.one,
  },
});
