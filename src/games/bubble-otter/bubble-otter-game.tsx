import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameCanvas } from '../action/game-canvas';
import { HeartHud } from '../action/ui/heart-hud';
import { PauseOverlay } from '../action/ui/pause-overlay';
import { ClearPanel } from '../ui/clear-panel';
import { FailPanel } from '../ui/fail-panel';
import { StagePicker } from '../ui/stage-picker';
import { ControlPad } from './control-pad';
import { HurryBanner } from './hurry-banner';
import { drawBubbleOtterWorld } from './draw';
import { BUBBLE_WORLD_SIZE, MAX_HEARTS } from './physics';
import { ScoreLine } from './score-line';
import { bubbleOtterSounds } from './sounds';
import { BUBBLE_OTTER_MAX_STARS, BUBBLE_OTTER_STAGES, DEV_UNLOCK_ALL_STAGES } from './stages';
import { useBubbleOtter } from './use-bubble-otter';

// 클리어 색종이를 잠깐 본 뒤 / 맞는 모습을 본 뒤 결과 창을 띄운다
const CLEAR_PANEL_DELAY_MS = 900;
const FAIL_PANEL_DELAY_MS = 700;

// 버블 해달 화면: 위에 스테이지 탭과 상태 줄, 가운데 고정 화면 판(캔버스), 아래 조작 버튼, 그 위에 결과·일시정지
export function BubbleOtterGame() {
  useSoundSet(bubbleOtterSounds);
  const game = useBubbleOtter();
  const { t } = useI18n();
  const playing = game.phase === 'playing' || game.phase === 'clearing';

  return (
    <View style={styles.container}>
      <View style={styles.top}>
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
        <HeartHud
          stageNumber={game.stageNumber}
          hearts={game.hearts}
          maxHearts={MAX_HEARTS}
          heartsLabel={t('bubbleOtter.heartsLabel', { count: game.hearts })}
          onPause={playing && !game.paused ? game.pause : null}
        />
        <ScoreLine score={game.score} cannonShots={game.cannonShots} />
      </View>
      <View style={styles.canvasArea}>
        {/* 판은 버튼으로만 조작한다 (캔버스 터치는 받지 않음) */}
        <GameCanvas
          worldSize={BUBBLE_WORLD_SIZE}
          world={game.world}
          input={game.input}
          draw={drawBubbleOtterWorld}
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
      </View>
      <ControlPad key={game.roundNumber} input={game.input} cannon={game.cannonShots > 0} />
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
