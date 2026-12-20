import { useCallback } from 'react';

import { useSoundSet } from '@/feedback';
import { useLandscape } from '@/hooks/use-screen-orientation';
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
import { StagePicker } from '../ui/stage-picker';
import { RunnerControlPad } from './control-pad';
import { drawRunnerWorld } from './draw';
import { MAX_HEARTS, RUNNER_WORLD_SIZE } from './physics';
import { runnerSounds } from './sounds';
import { BossBanner } from './boss-banner';
import { RUNNER_SPRITE_SOURCES } from './sprites';
import { DEV_UNLOCK_ALL_STAGES, RUNNER_MAX_STARS, RUNNER_STAGES } from './stages';
import { useRunner } from './use-runner';
import type { RunnerWorld } from './world';

// 결승선을 지나 색종이를 잠깐 본 뒤 클리어 패널을 띄운다
const CLEAR_PANEL_DELAY_MS = 1200;
// 쓰러지는 모습을 본 뒤 실패 패널을 띄운다
const FAIL_PANEL_DELAY_MS = 700;

// 목숨을 다 잃었을 때, 마지막에 쓰러진 이유별 안내
const FAIL_TEXTS = {
  hit: { icon: '💥', title: 'runner.failed', hint: 'runner.failedHint' },
  pit: { icon: '🕳️', title: 'runner.fellTitle', hint: 'runner.fellHint' },
  water: { icon: '🌊', title: 'runner.drownTitle', hint: 'runner.drownHint' },
  energy: { icon: '🪫', title: 'runner.energyTitle', hint: 'runner.energyHint' },
} as const;

// 러너 화면 (2026-12-21 가로): 화면을 꽉 채운 캔버스 위에 위 막대·스테이지 탭, 땅 아래 띠에 조작 버튼, 그 위에 안내·결과·일시정지
export function RunnerGame() {
  useSoundSet(runnerSounds);
  // 가로 화면으로 돌려서 한다 (2026-12-21 사용자 결정). 나가면 세로로 돌아간다
  useLandscape();
  const game = useRunner();
  // 그림은 로딩 화면에서 미리 불러 둔다. 혹시 아직이면 다 불러올 때까지 게임판을 비워 둔다
  const { images: sprites, ready } = useSkiaImages(RUNNER_SPRITE_SOURCES);
  const draw = useCallback(
    (ctx: DrawContext, world: RunnerWorld) => {
      'worklet';
      if (!ready) return;
      drawRunnerWorld(ctx, world, sprites);
    },
    [sprites, ready]
  );
  const { t } = useI18n();
  // 달리는 중 또는 쓰러졌다가 다시 시작을 기다리는 중
  const playing = game.phase === 'running' || game.phase === 'down';

  return (
    <ActionScreen
      landscape
      hud={
        <ActionHud
          title={t('stages.stage', { number: game.stageNumber })}
          hearts={game.hearts}
          maxHearts={MAX_HEARTS}
          heartsLabel={t('runner.heartsLabel', { count: game.hearts })}
          detail={t('runner.score', { score: game.score })}
        />
      }
      onPause={playing && !game.paused ? game.pause : null}
      stagePicker={
        !playing || game.paused ? (
          <StagePicker
            stages={RUNNER_STAGES}
            stageId={game.stage.id}
            bestResults={game.bestResults}
            onSelect={game.selectStage}
            maxStars={RUNNER_MAX_STARS}
            unlockAll={DEV_UNLOCK_ALL_STAGES}
            getLabel={(_, number) => `${number}`}
            getAccessibilityLabel={(_, number, stars) => t('runner.stageOption', { number, stars })}
          />
        ) : null
      }
      // 조작 버튼은 땅 아래 띠 위에 겹친다. 결과·일시정지 창을 가리지 않게 그때는 숨긴다
      bottom={
        (game.phase === 'ready' || playing) && !game.paused ? <RunnerControlPad key={game.roundNumber} input={game.input} /> : null
      }
    >
      {/* 걷기·점프는 아래 버튼으로, 화면 누르기는 시작할 때만 */}
      <GameCanvas
        worldSize={RUNNER_WORLD_SIZE}
        world={game.world}
        input={game.input}
        draw={draw}
        touchEnabled={!game.paused && game.phase === 'ready'}
      />
      <BossBanner banner={game.bossBanner} />
      {game.phase === 'ready' && (
        <StartHint key={game.roundNumber} title={t('runner.tapToStart')} controls={t('runner.controls')} />
      )}
      {game.phase === 'cleared' && game.result && (
        <ClearPanel
          stars={game.result.stars}
          maxStars={RUNNER_MAX_STARS}
          detail={t('runner.resultDetail', {
            score: game.result.score,
            coins: game.result.coins,
            total: game.totalCoins,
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
        />
      )}
      {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restart} />}
    </ActionScreen>
  );
}
