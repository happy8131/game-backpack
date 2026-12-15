import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameCanvas } from '../action/game-canvas';
import { HeartHud } from '../action/ui/heart-hud';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { StartHint } from '../action/ui/start-hint';
import { ClearPanel } from '../ui/clear-panel';
import { FailPanel } from '../ui/fail-panel';
import { StagePicker } from '../ui/stage-picker';
import { drawRunnerWorld } from './draw';
import { MAX_HEARTS, RUNNER_WORLD_SIZE } from './physics';
import { runnerSounds } from './sounds';
import { RUNNER_STAGES } from './stages';
import { useRunner } from './use-runner';

// 결승선을 지나 색종이를 잠깐 본 뒤 클리어 패널을 띄운다
const CLEAR_PANEL_DELAY_MS = 1200;
// 쓰러지는 모습을 본 뒤 실패 패널을 띄운다
const FAIL_PANEL_DELAY_MS = 700;

// 러너 화면: 위에 스테이지 탭과 상태 줄, 아래를 꽉 채운 캔버스, 그 위에 안내·결과·일시정지
export function RunnerGame() {
  useSoundSet(runnerSounds);
  const game = useRunner();
  const { t } = useI18n();

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <StagePicker
          stages={RUNNER_STAGES}
          stageId={game.stage.id}
          bestResults={game.bestResults}
          onSelect={game.selectStage}
          getLabel={(_, number) => `${number}`}
          getAccessibilityLabel={(_, number, stars) => t('runner.stageOption', { number, stars })}
        />
        <HeartHud
          stageNumber={game.stageNumber}
          hearts={game.hearts}
          maxHearts={MAX_HEARTS}
          heartsLabel={t('runner.heartsLabel', { count: game.hearts })}
          onPause={game.phase === 'running' && !game.paused ? game.pause : null}
        />
      </View>
      <View style={styles.canvasArea}>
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
            detail={t('runner.hitsDetail', { count: game.result.hits })}
            onRestart={game.restart}
            onNextStage={game.goToNextStage}
            delayMs={CLEAR_PANEL_DELAY_MS}
          />
        )}
        {game.phase === 'failed' && (
          <FailPanel
            icon="💥"
            title={t('runner.failed')}
            hint={t('runner.failedHint')}
            onRetry={game.restart}
            delayMs={FAIL_PANEL_DELAY_MS}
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
    paddingBottom: Spacing.three,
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
