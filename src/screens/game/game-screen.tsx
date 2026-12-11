import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useBackgroundMusic } from '@/feedback';
import { canPlayGame } from '@/games/access';
import { findGame } from '@/games/catalog';
import { hasGameRenderer, renderGame } from '@/games/registry';
import { TIER_LABEL_KEYS } from '@/games/types';
import { useUserTier } from '@/hooks/use-user-tier';
import { useI18n } from '@/i18n';

type GameScreenProps = {
  gameId: string;
};

// 게임 하나를 띄우는 공통 화면. 구독 등급으로 다시 확인해서 잠긴 게임은 열지 않는다.
export function GameScreen({ gameId }: GameScreenProps) {
  const game = findGame(gameId);
  const userTier = useUserTier();
  const { t } = useI18n();
  const canPlay =
    game !== undefined &&
    userTier !== null &&
    canPlayGame(userTier, game) &&
    hasGameRenderer(game.id);
  // 게임이 실제로 열릴 때만 배경음을 튼다 (잠김, 준비 중에는 틀지 않음)
  useBackgroundMusic(canPlay ? 'main' : null);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: game ? t(game.titleKey) : t('game.fallbackTitle') }} />
      <ScrollView contentContainerStyle={styles.content}>{renderBody()}</ScrollView>
    </ThemedView>
  );

  // 화면 본문: 게임 없음 / 등급 확인 중 / 잠김 / 준비 중 / 게임 순서로 판단
  function renderBody() {
    if (!game) return <Message text={t('game.notFound')} />;
    // 등급을 확인하기 전에는 게임을 열지 않는다
    if (userTier === null) return <Message text={t('game.checkingAccess')} />;
    if (!canPlayGame(userTier, game)) {
      return (
        <View style={styles.locked}>
          <ThemedText style={styles.lockIcon}>🔒</ThemedText>
          <ThemedText type="default">
            {t('game.locked', { tier: t(TIER_LABEL_KEYS[game.minTier]) })}
          </ThemedText>
        </View>
      );
    }
    return renderGame(game.id) ?? <Message text={t('game.comingSoon')} />;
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
