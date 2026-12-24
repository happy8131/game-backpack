import { useCallback } from 'react';

import { useSoundSet } from '@/feedback';
import { useLandscape } from '@/hooks/use-screen-orientation';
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
import { JungleControlPad } from './control-pad';
import { drawJungleWorld } from './draw';
import { JUNGLE_WORLD_SIZE, MAX_HEARTS } from './physics';
import { jungleSounds } from './sounds';
import { DEV_UNLOCK_ALL_STAGES, isStageBuilt, JUNGLE_MAX_STARS, JUNGLE_STAGES, type JungleStage } from './stages';
import { useJungle } from './use-jungle';
import type { JungleWorld } from './world';

const CLEAR_PANEL_DELAY_MS = 1200;
const FAIL_PANEL_DELAY_MS = 700;

const FAIL_TEXTS = {
  hit: { icon: '💥', title: 'jungle.failed', hint: 'jungle.failedHint' },
  pit: { icon: '🕳️', title: 'jungle.fellTitle', hint: 'jungle.fellHint' },
} as const;

// 정글 모험 화면 (19-3a): 가로로 꽉 채운 캔버스 위에 위 막대·스테이지 탭, 땅 아래 띠에 조작 버튼
export function JungleGame() {
  useSoundSet(jungleSounds);
  useLandscape();
  const game = useJungle();
  const draw = useCallback((ctx: DrawContext, world: JungleWorld) => {
    'worklet';
    drawJungleWorld(ctx, world);
  }, []);
  const { t } = useI18n();
  const playing = game.phase === 'running' || game.phase === 'down';

  return (
    <ActionScreen
      landscape
      hud={
        <ActionHud
          title={t('stages.stage', { number: game.stageNumber })}
          hearts={game.hearts}
          maxHearts={MAX_HEARTS}
          heartsLabel={t('jungle.heartsLabel', { count: game.hearts })}
          detail={t('jungle.score', { score: game.score })}
        />
      }
      onPause={playing && !game.paused ? game.pause : null}
      stagePicker={
        !playing || game.paused ? (
          <StagePicker
            stages={JUNGLE_STAGES}
            stageId={game.stage.id}
            bestResults={game.bestResults}
            onSelect={game.selectStage}
            maxStars={JUNGLE_MAX_STARS}
            unlockAll={DEV_UNLOCK_ALL_STAGES}
            // 아직 만들지 않은 칸은 🔜 (19-3c에서 채움)
            getLabel={(stage, number) => (isStageBuilt(stage as JungleStage) ? `${number}` : '🔜')}
            getAccessibilityLabel={(_, number, stars) => t('jungle.stageOption', { number, stars })}
          />
        ) : null
      }
      bottom={
        (game.phase === 'ready' || playing) && !game.paused ? (
          <JungleControlPad key={game.roundNumber} input={game.input} carrying={game.carrying} />
        ) : null
      }
    >
      <GameCanvas
        worldSize={JUNGLE_WORLD_SIZE}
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
        />
      )}
      {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restart} />}
    </ActionScreen>
  );
}
