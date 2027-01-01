import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useBackgroundMusic, useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import type { DrawContext } from '../action/drawing';
import { GameCanvas } from '../action/game-canvas';
import { useSkiaImages } from '../action/use-skia-images';
import { ActionHud } from '../action/ui/action-hud';
import { ActionScreen } from '../action/ui/action-screen';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { StartHint } from '../action/ui/start-hint';
import { ClearPanel } from '../ui/clear-panel';
import { FailPanel } from '../ui/fail-panel';
import { JungleControlPad } from './control-pad';
import { LetterPieces } from './letter-pieces';
import { MapFooter } from './map-footer';
import { drawJungleWorld } from './draw';
import { JUNGLE_WORLD_SIZE } from './physics';
import { jungleMusicFor, jungleSounds } from './sounds';
import { JUNGLE_SPRITE_SOURCES } from './sprites';
import { SwapButton } from './swap-button';
import { JUNGLE_MAX_STARS } from './stages';
import { useJungle } from './use-jungle';
import type { JungleWorld } from './world';
import { WorldMap } from './world-map';

const CLEAR_PANEL_DELAY_MS = 1200;
const FAIL_PANEL_DELAY_MS = 700;

const FAIL_TEXTS = {
  hit: { icon: '💥', title: 'jungle.failed', hint: 'jungle.failedHint' },
  pit: { icon: '🕳️', title: 'jungle.fellTitle', hint: 'jungle.fellHint' },
} as const;

// 정글 모험 화면 (19-3a): 가로로 꽉 채운 캔버스 위에 위 막대·스테이지 탭, 땅 아래 띠에 조작 버튼.
// 19-3b: 위 막대에 바꾸기 버튼, 탔을 때 구르기 버튼 모양이 바뀐다
// 19-3c1: 스테이지 탭 대신 월드 지도. 들어오면 지도, 일시정지·실패 창에서 🗺️로 돌아가고, 클리어 "다음"은 지도에서 걸어간다
export function JungleGame() {
  useSoundSet(jungleSounds);
  const game = useJungle();
  // 지도에서는 보고 있는 월드 곡, 게임에서는 그 스테이지 곡
  useBackgroundMusic(game.view === 'map' ? jungleMusicFor(game.map.worldIndex, false) : jungleMusicFor(game.worldIndex, game.isBossStage));
  // 그림은 로딩 화면에서 미리 불러 둔다. 혹시 아직이면 다 불러올 때까지 게임판을 비워 둔다
  const { images: sprites, ready } = useSkiaImages(JUNGLE_SPRITE_SOURCES);
  const draw = useCallback(
    (ctx: DrawContext, world: JungleWorld) => {
      'worklet';
      if (!ready) return;
      drawJungleWorld(ctx, world, sprites);
    },
    [sprites, ready]
  );
  const { t } = useI18n();
  const playing = game.phase === 'running' || game.phase === 'down';
  const mapButton = { label: t('jungle.map.button'), onPress: game.openMap };

  if (game.view === 'map') {
    const map = game.map;
    return (
      <ActionScreen
        hud={null}
        onPause={null}
        stagePicker={null}
        bottom={<MapFooter earned={map.stars.earned} max={map.stars.max} canStart={map.canStart} onStart={map.start} />}>
        <WorldMap
          // 월드를 넘기면 지도를 새로 그려 주인공 말을 그 월드 자리에 세운다
          key={map.worldIndex}
          worldIndex={map.worldIndex}
          selectedStageId={map.selectedStageId}
          bestResults={game.bestResults}
          arrivalStageId={map.arrivalStageId}
          getNodeState={map.getNodeState}
          canEnterWorld={map.canEnterWorld}
          onPressStage={map.pressStage}
          onChangeWorld={map.changeWorld}
          onArrived={map.arrive}
        />
      </ActionScreen>
    );
  }

  return (
    <ActionScreen
      hud={
        <View style={styles.hud}>
          <ActionHud
            title={t('stages.stage', { number: game.stageNumber })}
            detail={t('jungle.score', { score: game.score })}
          />
          {/* 모은 글자 조각 (정·글·모·험) */}
          <LetterPieces taken={game.letters} />
          {/* 남은 목숨: 🎈×숫자 (3개를 넘을 수 있어 하트 칸 대신 숫자) */}
          <Text style={styles.lives} accessibilityLabel={t('jungle.livesLabel', { count: game.lives })}>
            {`🎈×${game.lives}`}
          </Text>
          {/* 둘이 있고 안 탔을 때만 바꾸기 버튼 (19-3b) */}
          {playing && !game.paused && game.hasPartner && game.ride === null && (
            <SwapButton input={game.input} hero={game.hero} />
          )}
        </View>
      }
      onPause={playing && !game.paused ? game.pause : null}
      stagePicker={null}
      // 세로 화면 (2026-12-25 사용자 요청): 조작부는 게임판 아래에 늘 둔다 (숨기면 게임판 크기가 바뀌어 화면이 튄다)
      bottom={<JungleControlPad key={game.roundNumber} input={game.input} carrying={game.carrying} ride={game.ride} />}
    >
      <GameCanvas
        worldSize={JUNGLE_WORLD_SIZE}
        // 세로 화면에서 남는 위(하늘)·아래(흙)도 그린다
        bleed
        world={game.world}
        input={game.input}
        draw={draw}
        touchEnabled={!game.paused && game.phase === 'ready'}
      />
      {game.phase === 'ready' && (
        <StartHint key={game.roundNumber} title={t('jungle.tapToStart')} controls={t('jungle.controls')} />
      )}
      {game.phase === 'cleared' && game.result && (
        <ClearPanel
          stars={game.result.stars}
          maxStars={JUNGLE_MAX_STARS}
          detail={t('jungle.resultDetail', {
            score: game.result.score,
            fruits: game.result.fruits,
            total: game.totalFruits,
            count: game.result.hits,
          })}
          onRestart={game.restart}
          onNextStage={game.goToNextStage}
          delayMs={CLEAR_PANEL_DELAY_MS}
        />
      )}
      {game.phase === 'failed' && (
        <FailPanel
          icon={FAIL_TEXTS[game.failReason ?? 'hit'].icon}
          title={t(FAIL_TEXTS[game.failReason ?? 'hit'].title)}
          hint={t(FAIL_TEXTS[game.failReason ?? 'hit'].hint)}
          onRetry={game.restart}
          delayMs={FAIL_PANEL_DELAY_MS}
          extra={mapButton}
        />
      )}
      {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restart} extra={mapButton} />}
    </ActionScreen>
  );
}

const styles = StyleSheet.create({
  hud: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lives: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
});
