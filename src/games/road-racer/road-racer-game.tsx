import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameCanvas } from '../action/game-canvas';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { ClearPanel } from '../ui/clear-panel';
import { StagePicker } from '../ui/stage-picker';
import { BoostButton } from './boost-button';
import { Speedometer } from './speedometer';
import { CountdownBanner } from './countdown-banner';
import { drawRoadRacerWorld } from './draw';
import { RACER_WORLD_SIZE } from './physics';
import { RaceHud } from './race-hud';
import { roadRacerSounds } from './sounds';
import { DEV_UNLOCK_ALL_STAGES, QUALIFY_RANK, QUALIFY_STARS, ROAD_RACER_MAX_STARS, ROAD_RACER_STAGES } from './stages';
import { useRoadRacer } from './use-road-racer';

// 결승선을 넘고 차가 서는 모습을 본 뒤 결과 창을 띄운다
const FINISH_PANEL_DELAY_MS = 1200;

// 로드 레이서 화면: 위에 코스 탭과 상태 줄, 아래 빈 곳을 꽉 채운 도로(캔버스)와 그 위 반투명 부스터 버튼, 출발 세기·결과·일시정지.
export function RoadRacerGame() {
  useSoundSet(roadRacerSounds);
  const { t } = useI18n();
  const game = useRoadRacer(t('roadRacer.go'));
  const playing = game.phase !== 'finished';
  const worldSize = useMemo(() => ({ width: RACER_WORLD_SIZE.width, height: game.viewHeight }), [game.viewHeight]);

  return (
    <View style={styles.container}>
      <View style={styles.top}>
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
        <RaceHud
          courseNumber={game.courseNumber}
          time={game.time}
          rank={game.rank}
          total={game.totalCars}
          onPause={playing && !game.paused ? game.pause : null}
        />
      </View>
      <View style={styles.canvasArea} onLayout={game.onCanvasLayout}>
        {/* 도로 화면을 끌어서 차를 옆으로 움직인다 (일시정지·결승 뒤에는 터치를 받지 않음) */}
        <GameCanvas
          worldSize={worldSize}
          world={game.world}
          input={game.input}
          draw={drawRoadRacerWorld}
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.four,
  },
  top: {
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  canvasArea: {
    flex: 1,
  },
});
