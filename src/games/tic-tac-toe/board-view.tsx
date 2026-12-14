import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';

import { CellView } from './cell-view';
import type { Board, GameStatus } from './logic';
import { WinLine } from './win-line';

type BoardViewProps = {
  board: Board;
  status: GameStatus;
  // 칸을 누를 수 없는 상태 (게임 끝, AI 차례)
  locked: boolean;
  onPressCell: (index: number) => void;
};

// 3x3 보드와 이긴 줄 선
export function BoardView({ board, status, locked, onPressCell }: BoardViewProps) {
  const { t } = useI18n();
  const winningLine = status.kind === 'win' ? status.line : [];
  return (
    <View style={styles.board}>
      {board.map((cell, index) => {
        const order = winningLine.indexOf(index);
        return (
          <CellView
            key={index}
            cell={cell}
            winOrder={order === -1 ? null : order}
            disabled={locked}
            onPress={() => onPressCell(index)}
            accessibilityLabel={t('ticTacToe.cellLabel', {
              row: Math.floor(index / 3) + 1,
              col: (index % 3) + 1,
              value: cell ?? t('ticTacToe.emptyCell'),
            })}
          />
        );
      })}
      {status.kind === 'win' && <WinLine line={status.line} winner={status.winner} />}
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
});
