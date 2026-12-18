import { useFocusEffect, useRouter } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DevTierSwitcher } from '@/components/dev-tier-switcher';
import { TrialBadge } from '@/components/trial-badge';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { VISIBLE_GAMES } from '@/games/catalog';
import type { GameInfo } from '@/games/types';
import { useTrialStatus } from '@/hooks/use-trial-status';
import { useUserTier } from '@/hooks/use-user-tier';
import { SettingsModal } from '@/screens/settings/settings-modal';

import { FeaturedCard } from './featured-card';
import { cardAccess } from './game-access';
import { GameTile } from './game-tile';
import { LauncherColors } from './launcher-colors';
import { LauncherHeader } from './launcher-header';
import { buildLauncherSections, TILES_PER_ROW } from './launcher-layout';

// 런처(홈) 화면 (2026-12-18 개편): 항상 어두운 바탕에 큰 추천 카드와 작은 그림 카드 격자.
// 맨 위 앱 이름과 ⚙️ 설정 버튼, 체험 남은 일수. 잠긴 게임도 게임 화면으로 보내 그곳에서 잠금 안내를 보여 준다
export function LauncherScreen() {
  const router = useRouter();
  // 불러오는 중에는 무료로 보고 잠금을 표시한다
  const userTier = useUserTier() ?? 'free';
  const trialStatus = useTrialStatus();
  const [settingsVisible, setSettingsVisible] = useState(false);
  // 추천 카드는 날마다 바뀐다 (화면을 여는 시점 기준)
  const [openedAt] = useState(() => Date.now());
  const sections = useMemo(() => buildLauncherSections(VISIBLE_GAMES, openedAt), [openedAt]);

  // 홈은 늘 어두우니 상태 표시줄 글자를 밝게. 게임 화면으로 가면 기기 설정대로 되돌린다
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('auto');
    }, [])
  );

  const open = (game: GameInfo) => router.push({ pathname: '/game/[id]', params: { id: game.id } });

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.list}>
          <View style={styles.header}>
            <LauncherHeader onOpenSettings={() => setSettingsVisible(true)} />
            <TrialBadge status={trialStatus} />
            <DevTierSwitcher currentTier={userTier} />
          </View>
          {sections.map((section) =>
            section.kind === 'featured' ? (
              <FeaturedCard
                key={`featured-${section.game.id}`}
                game={section.game}
                access={cardAccess(userTier, section.game)}
                onPress={() => open(section.game)}
              />
            ) : (
              <View key={`row-${section.games[0].id}`} style={styles.row}>
                {section.games.map((game) => (
                  <GameTile key={game.id} game={game} access={cardAccess(userTier, game)} onPress={() => open(game)} />
                ))}
                {/* 줄이 덜 찼으면 빈칸을 채워 카드 크기를 맞춘다 */}
                {Array.from({ length: TILES_PER_ROW - section.games.length }, (_, index) => (
                  <View key={`empty-${index}`} style={styles.empty} />
                ))}
              </View>
            )
          )}
        </ScrollView>
      </SafeAreaView>
      <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: LauncherColors.background,
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  list: {
    padding: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
  },
  header: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two + Spacing.one,
  },
  empty: {
    flex: 1,
  },
});
