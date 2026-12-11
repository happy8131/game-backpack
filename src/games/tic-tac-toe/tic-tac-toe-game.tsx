import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n, type MessageKey } from '@/i18n';

import { chooseAiMove } from './ai';
import {
  createEmptyBoard,
  getGameStatus,
  getNextPlayer,
  playMove,
  type Board,
  type GameStatus,
  type Player,
} from './logic';

type Mode = 'ai' | 'pvp';

const MODE_LABEL_KEYS: Record<Mode, MessageKey> = {
  ai: 'ticTacToe.mode.ai',
  pvp: 'ticTacToe.mode.pvp',
};

// AI 대전에서 사람은 X(선공), AI는 O
const HUMAN_PLAYER: Player = 'X';
const AI_PLAYER: Player = 'O';
// AI가 바로 두면 어색해서 약간 기다렸다가 둔다
const AI_DELAY_MS = 400;

const PLAYER_COLORS: Record<Player, string> = {
  X: '#3c87f7',
  O: '#e5484d',
};

type Translate = ReturnType<typeof useI18n>['t'];

function getStatusMessage(status: GameStatus, mode: Mode, t: Translate): string {
  if (status.kind === 'draw') return t('ticTacToe.draw');
  if (status.kind === 'win') {
    if (mode === 'pvp') return t('ticTacToe.playerWins', { player: status.winner });
    return status.winner === HUMAN_PLAYER ? t('ticTacToe.youWin') : t('ticTacToe.aiWins');
  }
  if (mode === 'pvp') return t('ticTacToe.playerTurn', { player: status.next });
  return status.next === HUMAN_PLAYER
    ? t('ticTacToe.yourTurn', { player: HUMAN_PLAYER })
    : t('ticTacToe.aiThinking');
}

export function TicTacToeGame() {
  const theme = useTheme();
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>('ai');
  const [board, setBoard] = useState<Board>(createEmptyBoard);

  const status = getGameStatus(board);
  const isAiTurn = mode === 'ai' && status.kind === 'playing' && status.next === AI_PLAYER;
  const winningLine = status.kind === 'win' ? status.line : [];

  // AI 차례가 되면 잠시 뒤 AI가 수를 둔다
  useEffect(() => {
    if (!isAiTurn) return;
    const timer = setTimeout(() => {
      setBoard((current) => {
        // 기다리는 동안 다시 하기 등으로 상황이 바뀌었으면 두지 않는다
        if (getGameStatus(current).kind !== 'playing' || getNextPlayer(current) !== AI_PLAYER) {
          return current;
        }
        const move = chooseAiMove(current, AI_PLAYER);
        return move === null ? current : playMove(current, move);
      });
    }, AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isAiTurn, board]);

  const handleCellPress = (index: number) => {
    if (isAiTurn) return;
    setBoard((current) => playMove(current, index));
  };

  const restart = () => setBoard(createEmptyBoard());

  const changeMode = (nextMode: Mode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    restart();
  };

  return (
    <View style={styles.container}>
      {/* 대전 방식 선택 */}
      <ThemedView type="backgroundElement" style={styles.modeSwitch}>
        {(Object.keys(MODE_LABEL_KEYS) as Mode[]).map((item) => {
          const selected = item === mode;
          return (
            <Pressable
              key={item}
              onPress={() => changeMode(item)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.modeButton, selected && { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText type="smallBold" themeColor={selected ? 'text' : 'textSecondary'}>
                {t(MODE_LABEL_KEYS[item])}
              </ThemedText>
            </Pressable>
          );
        })}
      </ThemedView>

      <ThemedText type="default" style={styles.status} accessibilityLiveRegion="polite">
        {getStatusMessage(status, mode, t)}
      </ThemedText>

      {/* 3x3 보드 */}
      <View style={styles.board}>
        {board.map((cell, index) => {
          const highlighted = winningLine.includes(index);
          const disabled = cell !== null || status.kind !== 'playing' || isAiTurn;
          return (
            <Pressable
              key={index}
              onPress={() => handleCellPress(index)}
              disabled={disabled}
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

      <Pressable
        onPress={restart}
        accessibilityRole="button"
        style={({ pressed }) => [styles.restartButton, pressed && styles.pressed]}>
        <ThemedText type="smallBold" style={styles.restartText}>
          {t('ticTacToe.restart')}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: Spacing.four,
  },
  modeSwitch: {
    flexDirection: 'row',
    padding: Spacing.one,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
  modeButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
  status: {
    fontSize: 20,
    fontWeight: 700,
  },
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
