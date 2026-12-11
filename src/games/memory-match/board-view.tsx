import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

import { CardView } from './card-view';
import { isFaceUp, type BoardState } from './logic';
import type { MemoryMatchConfig } from './stages';

type BoardViewProps = {
  board: BoardState;
  size: MemoryMatchConfig;
  locked: boolean;
  onPressCard: (index: number) => void;
};

// 판이 넓을수록 카드가 작아지므로 그림 크기를 줄인다
function getSymbolSize(columns: number): number {
  if (columns >= 6) return 26;
  if (columns === 5) return 32;
  return 38;
}

// 카드 판 (가로 columns 칸)
export function BoardView({ board, size, locked, onPressCard }: BoardViewProps) {
  const { t } = useI18n();
  const symbolSize = getSymbolSize(size.columns);
  const cellWidth = `${100 / size.columns}%` as const;

  return (
    <View style={styles.board}>
      {board.cards.map((card, index) => {
        const faceUp = isFaceUp(board, index);
        return (
          <View key={card.id} style={[styles.cell, { width: cellWidth }]}>
            <CardView
              symbol={card.symbol}
              faceUp={faceUp}
              matched={board.matched[index]}
              symbolSize={symbolSize}
              disabled={locked}
              onPress={() => onPressCard(index)}
              accessibilityLabel={t('memoryMatch.cardLabel', {
                row: Math.floor(index / size.columns) + 1,
                col: (index % size.columns) + 1,
                value: faceUp ? card.symbol : t('memoryMatch.hiddenCard'),
              })}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    aspectRatio: 0.8,
    padding: Spacing.one,
  },
});
