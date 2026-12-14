import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameLayout } from '../game-layout';
import { BoardView } from './board-view';
import { ModeSwitch } from './mode-switch';
import { ticTacToeSounds } from './sounds';
import { getStatusMessage } from './status-message';
import { useTicTacToe } from './use-tic-tac-toe';

const MAX_WIDTH = 360;

// 틱택토 화면 (대전 방식과 상태 문구는 위에 고정): 대전 방식 선택, 상태 문구, 보드, 다시 하기
export function TicTacToeGame() {
  useSoundSet(ticTacToeSounds);
  const { t } = useI18n();
  const { mode, board, status, isAiTurn, pressCell, restart, changeMode } = useTicTacToe();

  return (
    <GameLayout
      maxWidth={MAX_WIDTH}
      top={
        <>
          <ModeSwitch mode={mode} onChange={changeMode} />
          <ThemedText type="default" style={styles.status} accessibilityLiveRegion="polite">
            {getStatusMessage(status, mode, t)}
          </ThemedText>
        </>
      }>
      <BoardView
        board={board}
        status={status}
        locked={status.kind !== 'playing' || isAiTurn}
        onPressCell={pressCell}
      />

      <Pressable
        onPress={restart}
        accessibilityRole="button"
        style={({ pressed }) => [styles.restartButton, pressed && styles.pressed]}>
        <ThemedText type="smallBold" style={styles.restartText}>
          {t('ticTacToe.restart')}
        </ThemedText>
      </Pressable>
    </GameLayout>
  );
}

const styles = StyleSheet.create({
  status: {
    fontSize: 20,
    fontWeight: 700,
  },
  restartButton: {
    backgroundColor: '#3c87f7',
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.five,
  },
  restartText: {
    color: '#ffffff',
  },
  pressed: {
    opacity: 0.7,
  },
});
