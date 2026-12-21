import { StyleSheet, View } from 'react-native';

import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameLayout } from '../game-layout';
import { ClearPanel } from '../ui/clear-panel';
import { StagePicker } from '../ui/stage-picker';
import { BoardView } from './board-view';
import { GoalBanner } from './goal-banner';
import { ResetButton } from './reset-button';
import { numberSlideSounds } from './sounds';
import { NUMBER_SLIDE_STAGES } from './stages';
import { StatusBar } from './status-bar';
import { useNumberSlide } from './use-number-slide';

const MAX_WIDTH = 420;
// 조각이 차례로 반짝이는 모습을 본 뒤 패널을 띄운다
const CLEAR_PANEL_DELAY_MS = 900;

// 숫자 밀기 화면 (2026-12-21, 19-1): 위에 고정(스테이지 탭, 상태 줄) + 목표 안내·숫자 판·처음부터 버튼, 클리어 패널
export function NumberSlideGame() {
  useSoundSet(numberSlideSounds);
  const game = useNumberSlide();
  const { t } = useI18n();

  return (
    <GameLayout
      maxWidth={MAX_WIDTH}
      top={
        <>
          <StagePicker
            stages={NUMBER_SLIDE_STAGES}
            stageId={game.stage.id}
            bestResults={game.bestResults}
            onSelect={game.selectStage}
            getLabel={(_, number) => `${number}`}
            getAccessibilityLabel={({ config }, number, stars) =>
              t('numberSlide.stageOption', { number, size: config.size, stars })
            }
          />
          <StatusBar stageNumber={game.stageNumber} target={game.target} moves={game.board.moves} />
        </>
      }>
      <GoalBanner size={game.stage.config.size} />
      <View style={styles.boardArea}>
        <BoardView key={game.roundNumber} board={game.board} cleared={game.cleared} onPressTile={game.press} />
        {game.cleared && game.stars !== null && (
          <ClearPanel
            stars={game.stars}
            detail={t('numberSlide.clearDetail', { moves: game.board.moves })}
            onRestart={game.restart}
            onNextStage={game.goToNextStage}
            delayMs={CLEAR_PANEL_DELAY_MS}
          />
        )}
      </View>
      <ResetButton canReset={game.board.moves > 0 && !game.cleared} onReset={game.restart} />
    </GameLayout>
  );
}

const styles = StyleSheet.create({
  boardArea: {
    width: '100%',
    minHeight: 320,
    justifyContent: 'center',
  },
});
