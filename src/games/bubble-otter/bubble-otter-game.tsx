import { useCallback } from 'react';

import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import type { DrawContext } from '../action/drawing';
import { GameCanvas } from '../action/game-canvas';
import { useSkiaImages } from '../action/use-skia-images';
import { ActionHud } from '../action/ui/action-hud';
import { ActionScreen } from '../action/ui/action-screen';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { ClearPanel } from '../ui/clear-panel';
import { FailPanel } from '../ui/fail-panel';
import { StagePicker } from '../ui/stage-picker';
import { ControlPad } from './control-pad';
import { HurryBanner } from './hurry-banner';
import { drawBubbleOtterWorld } from './draw';
import { BUBBLE_WORLD_SIZE, MAX_HEARTS } from './physics';
import { bubbleOtterSounds } from './sounds';
import { BUBBLE_SPRITE_SOURCES } from './sprites';
import { BUBBLE_OTTER_MAX_STARS, BUBBLE_OTTER_STAGES, DEV_UNLOCK_ALL_STAGES } from './stages';
import { useBubbleOtter } from './use-bubble-otter';
import type { BubbleWorld } from './world';

// 클리어 색종이를 잠깐 본 뒤 / 맞는 모습을 본 뒤 결과 창을 띄운다
const CLEAR_PANEL_DELAY_MS = 900;
const FAIL_PANEL_DELAY_MS = 700;

// 버블 해달 화면: 위에 스테이지 탭과 상태 줄, 가운데 고정 화면 판(캔버스), 아래 조작 버튼, 그 위에 결과·일시정지
export function BubbleOtterGame() {
  useSoundSet(bubbleOtterSounds);
  const game = useBubbleOtter();
  const { t } = useI18n();
  const playing = game.phase === 'playing' || game.phase === 'clearing';
  // 그림은 로딩 화면에서 미리 불러 둔다. 혹시 아직이면 다 불러올 때까지 게임판을 비워 둔다
  // (도형으로 그렸다가 그림으로 바뀌어 보이지 않게)
  const { images: sprites, ready } = useSkiaImages(BUBBLE_SPRITE_SOURCES);
  const draw = useCallback(
    (ctx: DrawContext, world: BubbleWorld) => {
      'worklet';
      if (!ready) return;
      drawBubbleOtterWorld(ctx, world, sprites);
    },
    [sprites, ready]
  );

  return (
    <ActionScreen
      hud={
        <ActionHud
          title={t('stages.stage', { number: game.stageNumber })}
          hearts={game.hearts}
          maxHearts={MAX_HEARTS}
          heartsLabel={t('bubbleOtter.heartsLabel', { count: game.hearts })}
          detail={
            t('bubbleOtter.score', { score: game.score }) +
            (game.cannonShots > 0 ? ` · ${t('bubbleOtter.cannon', { count: game.cannonShots })}` : '')
          }
        />
      }
      onPause={playing && !game.paused ? game.pause : null}
      stagePicker={
        !playing || game.paused ? (
          <StagePicker
            stages={BUBBLE_OTTER_STAGES}
            stageId={game.stage.id}
            bestResults={game.bestResults}
            onSelect={game.selectStage}
            maxStars={BUBBLE_OTTER_MAX_STARS}
            unlockAll={DEV_UNLOCK_ALL_STAGES}
            getLabel={(_, number) => `${number}`}
            getAccessibilityLabel={(_, number, stars) => t('bubbleOtter.stageOption', { number, stars })}
          />
        ) : null
      }
      bottom={<ControlPad key={game.roundNumber} input={game.input} cannon={game.cannonShots > 0} />}
    >
      {/* 판은 버튼으로만 조작한다 (캔버스 터치는 받지 않음) */}
      <GameCanvas
        worldSize={BUBBLE_WORLD_SIZE}
        world={game.world}
        input={game.input}
        draw={draw}
        touchEnabled={false}
      />
      {game.hurryCount > 0 && game.phase === 'playing' && <HurryBanner key={`hurry-${game.hurryCount}`} />}
      {game.phase === 'cleared' && game.result && (
        <ClearPanel
          stars={game.result.stars}
          maxStars={BUBBLE_OTTER_MAX_STARS}
          detail={t('bubbleOtter.resultDetail', { score: game.result.score, count: game.result.hits })}
          onRestart={game.restart}
          onNextStage={game.goToNextStage}
          delayMs={CLEAR_PANEL_DELAY_MS}
        />
      )}
      {game.phase === 'failed' && (
        <FailPanel
          icon="💥"
          title={t('bubbleOtter.failed')}
          hint={t('bubbleOtter.failedHint')}
          onRetry={game.restart}
          delayMs={FAIL_PANEL_DELAY_MS}
        />
      )}
      {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restart} />}
    </ActionScreen>
  );
}
