import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DevTierSwitcher } from '@/components/dev-tier-switcher';
import { GameCard } from '@/components/game-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TrialBadge } from '@/components/trial-badge';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { canPlayGame } from '@/games/access';
import { GAME_CATALOG } from '@/games/catalog';
import { useTrialStatus } from '@/hooks/use-trial-status';
import { useUserTier } from '@/hooks/use-user-tier';

const NUM_COLUMNS = 2;

// 런처(백팩) 화면: 체험 남은 일수, 게임 카드 목록과 잠금 표시
export function LauncherScreen() {
  const router = useRouter();
  // 불러오는 중에는 무료로 보고 잠금을 표시한다
  const userTier = useUserTier() ?? 'free';
  const trialStatus = useTrialStatus();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <FlatList
          data={GAME_CATALOG}
          keyExtractor={(game) => game.id}
          numColumns={NUM_COLUMNS}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              <TrialBadge status={trialStatus} />
              <ThemedText type="subtitle">게임 백팩</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                하고 싶은 게임을 골라보세요
              </ThemedText>
              <DevTierSwitcher currentTier={userTier} />
            </View>
          }
          renderItem={({ item }) => (
            <GameCard
              game={item}
              locked={!canPlayGame(userTier, item)}
              requiredTier={item.minTier}
              // 잠긴 게임도 게임 화면으로 보내고, 게임 화면에서 잠금 안내를 보여준다
              onPress={() => router.push({ pathname: '/game/[id]', params: { id: item.id } })}
            />
          )}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  list: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  row: {
    gap: Spacing.three,
  },
  header: {
    gap: Spacing.one,
    marginBottom: Spacing.two,
  },
});
