import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameCard } from '@/components/game-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';

import { MOCK_LAUNCHER_GAMES } from './mock-games';

const NUM_COLUMNS = 2;

// 런처(백팩) 화면: 게임 카드 목록과 잠금 표시
export function LauncherScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <FlatList
          data={MOCK_LAUNCHER_GAMES}
          keyExtractor={(game) => game.id}
          numColumns={NUM_COLUMNS}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              <ThemedText type="subtitle">게임 백팩</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                하고 싶은 게임을 골라보세요
              </ThemedText>
            </View>
          }
          renderItem={({ item }) => (
            // 게임 화면 연결은 3번(틱택토) 작업에서 추가한다.
            <GameCard game={item} locked={item.locked} requiredTier={item.requiredTier} />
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
