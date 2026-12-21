import { useCallback, useMemo } from 'react';
import { View } from 'react-native';

import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import type { DrawContext } from '../action/drawing';
import { GameCanvas } from '../action/game-canvas';
import { ActionHud } from '../action/ui/action-hud';
import { ActionScreen } from '../action/ui/action-screen';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { useSkiaImages } from '../action/use-skia-images';
import { ClearPanel } from '../ui/clear-panel';
import { StagePicker } from '../ui/stage-picker';
import { BoostButton } from './boost-button';
import { DriverPicker } from './driver-picker';
import { Speedometer } from './speedometer';
import { CountdownBanner } from './countdown-banner';
import { drawRoadRacerWorld } from './draw';
import { RACER_SPRITE_SOURCES } from './sprites';
import { RACER_WORLD_SIZE } from './physics';
import { roadRacerSounds } from './sounds';
import { DEV_UNLOCK_ALL_STAGES, QUALIFY_RANK, QUALIFY_STARS, ROAD_RACER_MAX_STARS, ROAD_RACER_STAGES } from './stages';
import { useRoadRacer } from './use-road-racer';
import type { RaceWorld } from './world';

// 결승선을 넘고 차가 서는 모습을 본 뒤 결과 창을 띄운다
const FINISH_PANEL_DELAY_MS = 1200;

// 로드 레이서 화면: 위에 코스 탭과 상태 줄, 아래 빈 곳을 꽉 채운 도로(캔버스)와 그 위 반투명 부스터 버튼, 출발 세기·결과·일시정지.
export function RoadRacerGame() {
  useSoundSet(roadRacerSounds);
  const { t } = useI18n();
  const game = useRoadRacer(t('roadRacer.go'));
  const playing = game.phase !== 'finished';
  const worldSize = useMemo(() => ({ width: RACER_WORLD_SIZE.width, height: game.viewHeight }), [game.viewHeight]);
  // 그림은 로딩 화면에서 미리 불러 둔다. 혹시 아직이면 그림이 없는 것은 도형으로 그린다
  const { images: sprites } = useSkiaImages(RACER_SPRITE_SOURCES);
  const draw = useCallback(
    (ctx: DrawContext, world: RaceWorld) => {
      'worklet';
      drawRoadRacerWorld(ctx, world, sprites);
    },
    [sprites]
  );

  return (
    <ActionScreen
      hud={
        <ActionHud
          title={t('roadRacer.course', { number: game.courseNumber })}
          detail={`${t('roadRacer.rank', { rank: game.rank, total: game.totalCars })} · ${t('roadRacer.time', { time: game.time.toFixed(1) })}`}
        />
      }
      onPause={game.phase === 'racing' && !game.paused ? game.pause : null}
      stagePicker={
        game.phase !== 'racing' || game.paused ? (
          <View>
            <StagePicker
              stages={ROAD_RACER_STAGES}
              stageId={game.stage.id}
              bestResults={game.bestResults}
              onSelect={game.selectStage}
              maxStars={ROAD_RACER_MAX_STARS}
              unlockAll={DEV_UNLOCK_ALL_STAGES}
              minStarsToUnlock={QUALIFY_STARS}
              getLabel={(_, number) => `${number}`}
              getAccessibilityLabel={(_, number, stars) => t('roadRacer.courseOption', { number, stars })}
            />
            <DriverPicker driver={game.driver} onSelect={game.selectDriver} />
          </View>
        ) : null
      }
      onCanvasLayout={game.onCanvasLayout}
    >
      {/* 도로 화면을 끌어서 차를 옆으로 움직인다 (일시정지·결승 뒤에는 터치를 받지 않음) */}
      <GameCanvas
        worldSize={worldSize}
        world={game.world}
        input={game.input}
        draw={draw}
        touchEnabled={!game.paused && game.phase !== 'finished'}
      />
      {playing && <BoostButton key={game.roundNumber} input={game.input} cans={game.boostCans} />}
      {playing && <Speedometer speed={game.speed} state={game.speedState} />}
      {game.countText !== null && <CountdownBanner key={`count-${game.countKey}`} text={game.countText} />}
      {game.phase === 'finished' && game.result && (
        <ClearPanel
          stars={game.result.stars}
          maxStars={ROAD_RACER_MAX_STARS}
          detail={
            t('roadRacer.resultDetail', { rank: game.result.rank, time: game.result.time.toFixed(1) }) +
            (game.needsQualify ? `\n${t('roadRacer.qualifyHint', { rank: QUALIFY_RANK })}` : '')
          }
          onRestart={game.restart}
          onNextStage={game.goToNextStage}
          delayMs={FINISH_PANEL_DELAY_MS}
        />
      )}
      {game.paused && <PauseOverlay onResume={game.resume} onRestart={game.restart} />}
    </ActionScreen>
  );
}
