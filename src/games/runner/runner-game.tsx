import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameCanvas } from '../action/game-canvas';
import { ActionHud } from '../action/ui/action-hud';
import { ActionScreen } from '../action/ui/action-screen';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { StartHint } from '../action/ui/start-hint';
import { ClearPanel } from '../ui/clear-panel';
import { FailPanel } from '../ui/fail-panel';
import { StagePicker } from '../ui/stage-picker';
import { drawRunnerWorld } from './draw';
import { MAX_HEARTS, RUNNER_WORLD_SIZE } from './physics';
import { runnerSounds } from './sounds';
import { DEV_UNLOCK_ALL_STAGES, RUNNER_MAX_STARS, RUNNER_STAGES } from './stages';
import { useRunner } from './use-runner';

// 결승선을 지나 색종이를 잠깐 본 뒤 클리어 패널을 띄운다
const CLEAR_PANEL_DELAY_MS = 1200;
// 쓰러지는 모습을 본 뒤 실패 패널을 띄운다
const FAIL_PANEL_DELAY_MS = 700;

// 실패 이유별 안내 (구덩이·물은 하트와 관계없이 바로 실패)
const FAIL_TEXTS = {
  hearts: { icon: '💥', title: 'runner.failed', hint: 'runner.failedHint' },
  pit: { icon: '🕳️', title: 'runner.fellTitle', hint: 'runner.fellHint' },
  water: { icon: '🌊', title: 'runner.drownTitle', hint: 'runner.drownHint' },
} as const;

// 러너 화면: 위에 스테이지 탭과 상태 줄, 아래를 꽉 채운 캔버스, 그 위에 안내·결과·일시정지
export function RunnerGame() {
  useSoundSet(runnerSounds);
  const game = useRunner();
  const { t } = useI18n();

  return (
    <ActionScreen
      hud={
        <ActionHud
          title={t('stages.stage', { number: game.stageNumber })}
          hearts={game.hearts}
          maxHearts={MAX_HEARTS}
          heartsLabel={t('runner.heartsLabel', { count: game.hearts })}
          detail={t('runner.score', { score: game.score })}
        />
      }
      onPause={game.phase === 'running' && !game.paused ? game.pause : null}
      stagePicker={
        game.phase !== 'running' || game.paused ? (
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
    >
      <GameCanvas
        worldSize={RUNNER_WORLD_SIZE}
        world={game.world}
        input={game.input}
        draw={drawRunnerWorld}
        touchEnabled={!game.paused && (game.phase === 'ready' || game.phase === 'running')}
      />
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
          icon={FAIL_TEXTS[game.failReason ?? 'hearts'].icon}
          title={t(FAIL_TEXTS[game.failReason ?? 'hearts'].title)}
          hint={t(FAIL_TEXTS[game.failReason ?? 'hearts'].hint)}
          onRetry={game.restart}
          delayMs={FAIL_PANEL_DELAY_MS}
        />
      )}
      {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restart} />}
    </ActionScreen>
  );
}
