import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { SubscribeGuideModal } from '@/components/subscribe-guide-modal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useBackgroundMusic } from '@/feedback';
import { canEnterGame, canPlayStage } from '@/games/access';
import { findGame } from '@/games/catalog';
import { getGameMusic, needsGameLoading, renderGame } from '@/games/registry';
import { StageSessionProvider, type StageSession } from '@/games/stage-session';
import { TIER_LABEL_KEYS, type GameInfo } from '@/games/types';
import { useUserTier } from '@/hooks/use-user-tier';
import { useI18n } from '@/i18n';

import { GameLoading } from './game-loading';

// 로딩 화면: 화면이 열리는 움직임이 끝난 뒤 게임을 띄운다. 게임이 뜨면 바로 걷는다
// (덮어 둔 채로 두면 뒤에서 게임이 먼저 시작돼 보이지 않는 사이에 맞을 수 있음)
const MOUNT_GAME_MS = 500;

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
  // 액션 게임은 로딩 화면을 먼저 보여 주고 (2026-12-18 사용자 요청), 그 뒤에서 게임을 띄운다
  const loading = canEnter && needsGameLoading(game.id);
  const [gameMounted, setGameMounted] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setGameMounted(true), MOUNT_GAME_MS);
    return () => clearTimeout(timer);
  }, [loading]);
  // 게임마다 자기 배경음을 튼다 (잠긴 화면·확인 중·로딩 중에는 틀지 않음)
  useBackgroundMusic(canEnter && (!loading || gameMounted) ? getGameMusic(game.id) : null);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: game ? t(game.titleKey) : t('game.fallbackTitle') }} />
      {/* 스크롤은 게임 안(GameLayout의 판 영역)에서만 일어난다 */}
      {renderBody()}
      {loading && !gameMounted && game && <GameLoading emoji={game.emoji} title={t(game.titleKey)} />}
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
    // 로딩 화면 뒤에서 게임을 띄울 때까지 기다린다
    if (loading && !gameMounted) return null;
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
