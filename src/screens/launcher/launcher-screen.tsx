import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DevTierSwitcher } from '@/components/dev-tier-switcher';
import { GameCard } from '@/components/game-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TrialBadge } from '@/components/trial-badge';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { canEnterGame, isTrialOnly } from '@/games/access';
import { VISIBLE_GAMES } from '@/games/catalog';
import { useTrialStatus } from '@/hooks/use-trial-status';
import { useUserTier } from '@/hooks/use-user-tier';
import { useI18n } from '@/i18n';
import { SettingsModal } from '@/screens/settings/settings-modal';

const NUM_COLUMNS = 2;

// 런처(백팩) 화면: 체험 남은 일수, 게임 카드 목록과 잠금 표시, ⚙️ 버튼으로 설정 모달
export function LauncherScreen() {
  const router = useRouter();
  // 불러오는 중에는 무료로 보고 잠금을 표시한다
  const userTier = useUserTier() ?? 'free';
  const trialStatus = useTrialStatus();
  const { t } = useI18n();
  const [settingsVisible, setSettingsVisible] = useState(false);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <FlatList
          data={VISIBLE_GAMES}
          keyExtractor={(game) => game.id}
          numColumns={NUM_COLUMNS}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              {/* 윗줄: 왼쪽 체험 배지, 오른쪽 설정 버튼 */}
              <View style={styles.topRow}>
                <TrialBadge status={trialStatus} />
                <Pressable
                  onPress={() => setSettingsVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel={t('launcher.openSettings')}
                  hitSlop={Spacing.two}
                  style={({ pressed }) => [styles.settingsButton, pressed && styles.pressed]}>
                  <ThemedText style={styles.settingsIcon}>⚙️</ThemedText>
                </Pressable>
              </View>
              <ThemedText type="subtitle">{t('launcher.title')}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {t('launcher.subtitle')}
              </ThemedText>
              <DevTierSwitcher currentTier={userTier} />
            </View>
          }
          renderItem={({ item }) => (
            <GameCard
              game={item}
              locked={!canEnterGame(userTier, item)}
              trial={isTrialOnly(userTier, item)}
              requiredTier={item.minTier}
              // 잠긴 게임도 게임 화면으로 보내고, 게임 화면에서 잠금 안내를 보여준다
              onPress={() => router.push({ pathname: '/game/[id]', params: { id: item.id } })}
            />
          )}
        />
      </SafeAreaView>
      <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 36,
  },
  settingsButton: {
    marginLeft: 'auto',
    padding: Spacing.one,
  },
  settingsIcon: {
    fontSize: 24,
    lineHeight: 30,
  },
  pressed: {
    opacity: 0.6,
  },
});
