import { Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { SubscribeGuideModal } from '@/components/subscribe-guide-modal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useBackgroundMusic } from '@/feedback';
import { canEnterGame, canPlayStage } from '@/games/access';
import { findGame } from '@/games/catalog';
import { getGameMusic, renderGame } from '@/games/registry';
import { StageSessionProvider, type StageSession } from '@/games/stage-session';
import { TIER_LABEL_KEYS, type GameInfo } from '@/games/types';
import { useUserTier } from '@/hooks/use-user-tier';
import { useI18n } from '@/i18n';

type GameScreenProps = {
  gameId: string;
};

// 게임 하나를 띄우는 공통 화면. 구독 등급으로 다시 확인해서 잠긴 게임은 열지 않는다.
// 무료 사용자는 베이직 게임을 맛보기 스테이지(러너 5, 비행기 슈팅 4)까지만 할 수 있다: 게임 안 스테이지 탭과
// "다음 스테이지"가 StageSession으로 등급을 확인하고, 막히면 구독 안내 창을 띄운다
export function GameScreen({ gameId }: GameScreenProps) {
  const game = findGame(gameId);
  const userTier = useUserTier();
  const { t } = useI18n();
  const [guideVisible, setGuideVisible] = useState(false);

  // 등급을 확인했고 들어갈 수 있을 때만 게임을 띄운다
  const canEnter = game !== undefined && userTier !== null && canEnterGame(userTier, game);
  // 게임마다 자기 배경음을 튼다 (잠긴 화면·확인 중에는 틀지 않음)
  useBackgroundMusic(canEnter ? getGameMusic(game.id) : null);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: game ? t(game.titleKey) : t('game.fallbackTitle') }} />
      {/* 스크롤은 게임 안(GameLayout의 판 영역)에서만 일어난다 */}
      {renderBody()}
      {game && (
        <SubscribeGuideModal
          visible={guideVisible}
          tier={game.minTier}
          trialStages={game.trialStages ?? 0}
          onClose={() => setGuideVisible(false)} />
      )}
    </ThemedView>
  );

  // 화면 본문: 게임 없음 / 등급 확인 중 / 잠김 / 준비 중 / 게임 순서로 판단
  function renderBody() {
    if (!game) return <Message text={t('game.notFound')} />;
    // 등급을 확인하기 전에는 게임을 열지 않는다
    if (userTier === null) return <Message text={t('game.checkingAccess')} />;
    if (!canEnterGame(userTier, game)) return <TierLocked game={game} />;
    const tier = userTier;
    const session: StageSession = {
      canPlayStage: (stageIndex) => canPlayStage(tier, game, stageIndex),
      showSubscribeGuide: () => setGuideVisible(true),
      lockedTierLabel: t(TIER_LABEL_KEYS[game.minTier]),
    };
    return (
      <StageSessionProvider value={session}>
        {renderGame(game.id) ?? <Message text={t('game.comingSoon')} />}
      </StageSessionProvider>
    );
  }
}

// 등급이 모자라 잠긴 게임 안내
function TierLocked({ game }: { game: GameInfo }) {
  const { t } = useI18n();
  return (
    <View style={[styles.message, styles.locked]}>
      <ThemedText style={styles.lockIcon}>🔒</ThemedText>
      <ThemedText type="default">{t('game.locked', { tier: t(TIER_LABEL_KEYS[game.minTier]) })}</ThemedText>
    </View>
  );
}

function Message({ text }: { text: string }) {
  return (
    <View style={styles.message}>
      <ThemedText type="default" themeColor="textSecondary">
        {text}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // 안내 문구(없음, 확인 중, 잠김, 준비 중)는 위쪽 가운데에 둔다
  message: {
    alignItems: 'center',
    padding: Spacing.four,
  },
  locked: {
    gap: Spacing.two,
  },
  lockIcon: {
    fontSize: 48,
    lineHeight: 56,
  },
});
