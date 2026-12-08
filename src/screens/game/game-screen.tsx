import { Stack } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { findGame } from '@/games/catalog';
import { renderGame } from '@/games/registry';

type GameScreenProps = {
  gameId: string;
};

// 게임 하나를 띄우는 공통 화면. 아직 만들지 않은 게임은 준비 중으로 표시한다.
export function GameScreen({ gameId }: GameScreenProps) {
  const game = findGame(gameId);
  const gameView = renderGame(gameId);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: game?.title ?? '게임' }} />
      <ScrollView contentContainerStyle={styles.content}>
        {gameView ?? (
          <ThemedText type="default" themeColor="textSecondary">
            {game ? '준비 중인 게임이에요' : '게임을 찾을 수 없어요'}
          </ThemedText>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    padding: Spacing.four,
  },
});
