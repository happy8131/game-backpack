import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { canPlayGame } from '@/games/access';
import { findGame } from '@/games/catalog';
import { renderGame } from '@/games/registry';
import { TIER_LABELS } from '@/games/types';
import { useUserTier } from '@/hooks/use-user-tier';

type GameScreenProps = {
  gameId: string;
};

// 게임 하나를 띄우는 공통 화면. 구독 등급으로 다시 확인해서 잠긴 게임은 열지 않는다.
export function GameScreen({ gameId }: GameScreenProps) {
  const game = findGame(gameId);
  const userTier = useUserTier();

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: game?.title ?? '게임' }} />
      <ScrollView contentContainerStyle={styles.content}>{renderBody()}</ScrollView>
    </ThemedView>
  );

  // 화면 본문: 게임 없음 / 등급 확인 중 / 잠김 / 준비 중 / 게임 순서로 판단
  function renderBody() {
    if (!game) return <Message text="게임을 찾을 수 없어요" />;
    // 등급을 확인하기 전에는 게임을 열지 않는다
    if (userTier === null) return <Message text="이용 권한을 확인하는 중..." />;
    if (!canPlayGame(userTier, game)) {
      return (
        <View style={styles.locked}>
          <ThemedText style={styles.lockIcon}>🔒</ThemedText>
          <ThemedText type="default">
            {TIER_LABELS[game.minTier]} 이상 구독에서 이용할 수 있어요
          </ThemedText>
        </View>
      );
    }
    return renderGame(game.id) ?? <Message text="준비 중인 게임이에요" />;
  }
}

function Message({ text }: { text: string }) {
  return (
    <ThemedText type="default" themeColor="textSecondary">
      {text}
    </ThemedText>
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
  locked: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  lockIcon: {
    fontSize: 48,
    lineHeight: 56,
  },
});
