import { StatusBar } from 'expo-status-bar';
import { useCallback, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showInterstitialAd } from '@/api/ads';
import { AdPlaceholder } from '@/components/ad-placeholder';
import { SubscribeGuideModal } from '@/components/subscribe-guide-modal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useBackgroundMusic } from '@/feedback';
import { canEnterGame, canPlayStage } from '@/games/access';
import { isAdDue } from '@/games/ad-schedule';
import { findGame } from '@/games/catalog';
import { getGameLoading, getGameMusic, renderGame } from '@/games/registry';
import { StageSessionProvider, type StageSession } from '@/games/stage-session';
import { TIER_LABEL_KEYS, type GameInfo } from '@/games/types';
import { GameTopBar } from '@/games/ui/game-top-bar';
import { GAME_TOP_BAR_HEIGHT } from '@/games/ui/top-bar-colors';
import { useUserTier } from '@/hooks/use-user-tier';
import { useI18n } from '@/i18n';

import { GameLoading } from './game-loading';

type GameScreenProps = {
  gameId: string;
};

// 게임 하나를 띄우는 공통 화면. 구독 등급으로 다시 확인해서 잠긴 게임은 열지 않는다.
// 무료 사용자는 액션 게임을 맛보기 스테이지(러너 5, 비행기 슈팅 4, 버블 해달 5, 로드 레이서 3)까지만 할 수 있다: 게임 안 스테이지 탭과
// "다음 스테이지"가 StageSession으로 등급을 확인하고, 막히면 구독 안내 창을 띄운다
export function GameScreen({ gameId }: GameScreenProps) {
  const game = findGame(gameId);
  const userTier = useUserTier();
  const { t } = useI18n();
  const [guideVisible, setGuideVisible] = useState(false);
  // 광고가 끝나면 넘어갈 다음 스테이지 (개발 빌드에서 광고 자리를 보여 주는 동안)
  const [afterAd, setAfterAd] = useState<(() => void) | null>(null);
  const finishAd = useCallback(() => {
    const go = afterAd;
    setAfterAd(null);
    if (go) showInterstitialAd().finally(go);
  }, [afterAd]);

  // 등급을 확인했고 들어갈 수 있을 때만 게임을 띄운다
  const canEnter = game !== undefined && userTier !== null && canEnterGame(userTier, game);
  // 액션 게임은 게임별 로딩 화면을 먼저 보여 주고, 누르면 게임을 띄운다 (2026-12-18 사용자 결정).
  // 게임은 누른 뒤에 띄운다: 뜨자마자 시작하는 게임(버블 해달, 로드 레이서)이 가려진 채 시작되지 않게
  const loadingInfo = canEnter ? getGameLoading(game.id) : null;
  const [started, setStarted] = useState(false);
  const showLoading = loadingInfo !== null && !started;
  // 게임마다 자기 배경음을 튼다 (잠긴 화면·확인 중·로딩 중에는 틀지 않음)
  useBackgroundMusic(canEnter && !showLoading ? getGameMusic(game.id) : null);

  return (
    <ThemedView style={styles.container}>
      {/* 게임 중에는 휴대폰 상태 표시줄(시계·배터리)을 숨긴다 (2026-12-18 전체화면 개편) */}
      <StatusBar hidden />
      {/* 스크롤은 게임 안(GameLayout의 판 영역)에서만 일어난다 */}
      {renderBody()}
      {showLoading && game && (
        <GameLoading info={loadingInfo} thumbnail={game.loadingImage ?? game.thumbnail} emoji={game.emoji} title={t(game.titleKey)} onStart={() => setStarted(true)} />
      )}
      {/* 로딩 화면에서도 나가기·소리 버튼 */}
      {showLoading && <GameTopBar />}
      <AdPlaceholder visible={afterAd !== null} onDone={finishAd} />
      {game && (
        <SubscribeGuideModal
          visible={guideVisible}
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
      // 무료 사용자만 3번에 한 번 광고 (구독하면 없음)
      beforeNextStage: (go) => {
        if (tier !== 'free' || !isAdDue()) {
          go();
          return;
        }
        if (__DEV__) setAfterAd(() => go);
        else showInterstitialAd().finally(go);
      },
    };
    // 로딩 화면을 누를 때까지 게임을 띄우지 않는다
    if (showLoading) return null;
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
    <Notice gap>
      <ThemedText style={styles.lockIcon}>🔒</ThemedText>
      <ThemedText type="default">{t('game.locked', { tier: t(TIER_LABEL_KEYS[game.minTier]) })}</ThemedText>
    </Notice>
  );
}

function Message({ text }: { text: string }) {
  return (
    <Notice>
      <ThemedText type="default" themeColor="textSecondary">
        {text}
      </ThemedText>
    </Notice>
  );
}

// 안내 화면 틀: 머리말이 없으니 위 막대(나가기)를 겹치고 그 아래에 안내를 둔다
function Notice({ children, gap = false }: { children: ReactNode; gap?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.notice}>
      <View style={[styles.message, gap && styles.locked, { paddingTop: insets.top + GAME_TOP_BAR_HEIGHT + Spacing.four }]}>
        {children}
      </View>
      <GameTopBar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  notice: {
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
