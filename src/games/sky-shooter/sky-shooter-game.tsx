import { useCallback } from 'react';

import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import type { DrawContext } from '../action/drawing';
import { GameCanvas } from '../action/game-canvas';
import { ActionHud } from '../action/ui/action-hud';
import { ActionScreen } from '../action/ui/action-screen';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { StartHint } from '../action/ui/start-hint';
import { ClearPanel } from '../ui/clear-panel';
import { FailPanel } from '../ui/fail-panel';
import { StagePicker } from '../ui/stage-picker';
import { BossHintBanner } from './boss-hint-banner';
import { BossWarningBanner } from './boss-warning-banner';
import { drawSkyShooterWorld } from './draw';
import { MAX_HEARTS, SKY_WORLD_SIZE } from './physics';
import { skyShooterSounds } from './sounds';
import { SpecialButton } from './special-button';
import { DEV_UNLOCK_ALL_STAGES, SKY_SHOOTER_MAX_STARS, SKY_SHOOTER_STAGES } from './stages';
import { useSkyShooter } from './use-sky-shooter';
import { useSkyShooterSprites } from './use-sprites';
import type { SkyShooterWorld } from './world';

// 보스 폭발과 색종이를 잠깐 본 뒤 클리어 패널을 띄운다
const CLEAR_PANEL_DELAY_MS = 1400;
// 격추되는 모습을 본 뒤 실패 패널을 띄운다
const FAIL_PANEL_DELAY_MS = 900;

// 비행기 슈팅 화면: 위에 스테이지 탭과 상태 줄, 아래를 꽉 채운 캔버스, 그 위에 안내·결과·일시정지
export function SkyShooterGame() {
  useSoundSet(skyShooterSounds);
  const game = useSkyShooter();
  // 그림은 로딩 화면에서 미리 불러 둔다. 혹시 아직이면 다 불러올 때까지 게임판을 비워 둔다
  // (도형으로 그렸다가 그림으로 바뀌어 보이지 않게)
  const { images: sprites, ready } = useSkyShooterSprites();
  const draw = useCallback(
    (ctx: DrawContext, world: SkyShooterWorld) => {
      'worklet';
      if (!ready) return;
      drawSkyShooterWorld(ctx, world, sprites);
    },
    [sprites, ready]
  );
  const { t } = useI18n();

  return (
    <ActionScreen
      hud={
        <ActionHud
          title={t('stages.stage', { number: game.stageNumber })}
          hearts={game.hearts}
          maxHearts={MAX_HEARTS}
          heartsLabel={t('skyShooter.heartsLabel', { count: game.hearts })}
          detail={`${t('skyShooter.score', { score: game.score })} · ${t('skyShooter.retries', { count: game.retriesLeft })}`}
        />
      }
      onPause={game.phase === 'running' && !game.paused ? game.pause : null}
      stagePicker={
        game.phase !== 'running' || game.paused ? (
          <StagePicker
            stages={SKY_SHOOTER_STAGES}
            stageId={game.stage.id}
            bestResults={game.bestResults}
            onSelect={game.selectStage}
            getLabel={(_, number) => `${number}`}
            getAccessibilityLabel={(_, number, stars) => t('skyShooter.stageOption', { number, stars })}
            maxStars={SKY_SHOOTER_MAX_STARS}
            unlockAll={DEV_UNLOCK_ALL_STAGES}
          />
        ) : null
      }
    >
      <GameCanvas
        worldSize={SKY_WORLD_SIZE}
        world={game.world}
        input={game.input}
        draw={draw}
        touchEnabled={!game.paused && (game.phase === 'ready' || game.phase === 'running')}
      />
      {game.phase === 'running' && !game.paused && <SpecialButton input={game.input} ready={game.specialReady} />}
      {game.phase === 'ready' && (
        <StartHint
          key={game.roundNumber}
          title={t('skyShooter.tapToStart')}
          controls={t('skyShooter.controls')}
        />
      )}
      {game.phase === 'running' && game.warningCount > 0 && <BossWarningBanner key={`warning-${game.warningCount}`} />}
      {game.phase === 'running' && game.hintCount > 0 && (
        <BossHintBanner key={`hint-${game.hintCount}`} text={t('skyShooter.carrierHint')} />
      )}
      {game.phase === 'cleared' && game.result && (
        <ClearPanel
          stars={game.result.stars}
          maxStars={SKY_SHOOTER_MAX_STARS}
          detail={t('skyShooter.resultDetail', { score: game.result.score, count: game.result.hits })}
          onRestart={game.restart}
          onNextStage={game.goToNextStage}
          delayMs={CLEAR_PANEL_DELAY_MS}
        />
      )}
      {game.phase === 'failed' &&
        (game.gameOver ? (
          // 다시하기를 다 쓰고 또 실패: 기록이 지워졌고 1단계부터
          <FailPanel
            icon="💀"
            title={t('skyShooter.gameOver')}
            hint={t('skyShooter.gameOverHint')}
            onRetry={game.restartFromFirst}
            retryLabel={t('skyShooter.restartFromFirst')}
            delayMs={FAIL_PANEL_DELAY_MS}
          />
        ) : (
          <FailPanel
            icon="💥"
            title={t('skyShooter.failed')}
            hint={t(game.retriesShown === 1 ? 'skyShooter.lastChanceHint' : 'skyShooter.failedHint')}
            onRetry={game.restart}
            retryLabel={t('skyShooter.retryWithCount', { count: game.retriesShown })}
            delayMs={FAIL_PANEL_DELAY_MS}
          />
        ))}
      {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restartFromPause ?? undefined} />}
    </ActionScreen>
  );
}
