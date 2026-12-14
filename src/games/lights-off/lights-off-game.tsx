import { StyleSheet, View } from 'react-native';

import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameLayout } from '../game-layout';
import { ClearPanel } from '../ui/clear-panel';
import { StagePicker } from '../ui/stage-picker';
import { BoardView } from './board-view';
import { GoalBanner } from './goal-banner';
import { ResetButton } from './reset-button';
import { lightsOffSounds } from './sounds';
import { LIGHTS_OFF_STAGES } from './stages';
import { StatusBar } from './status-bar';
import { useLightsOff } from './use-lights-off';

const MAX_WIDTH = 420;
// 클리어 물결 효과를 본 뒤 패널을 띄운다
const CLEAR_PANEL_DELAY_MS = 900;

// 불 끄기 화면: 위에 고정(스테이지 탭, 상태 줄) + 스크롤되는 목표 안내·불 판·처음부터 버튼, 클리어 패널
export function LightsOffGame() {
  useSoundSet(lightsOffSounds);
  const game = useLightsOff();
  const { t } = useI18n();

  return (
    <GameLayout
      maxWidth={MAX_WIDTH}
      top={
        <>
          <StagePicker
            stages={LIGHTS_OFF_STAGES}
            stageId={game.stage.id}
            bestResults={game.bestResults}
            onSelect={game.selectStage}
            getLabel={(_, number) => `${number}`}
            getAccessibilityLabel={({ config }, number, stars) =>
              t('lightsOff.stageOption', { number, size: config.size, stars })
            }
          />
          <StatusBar stageNumber={game.stageNumber} minMoves={game.minMoves} moves={game.board.moves} />
        </>
      }>
      <GoalBanner />
      <View style={styles.boardArea}>
        <BoardView key={game.roundNumber} board={game.board} cleared={game.cleared} onPressCell={game.press} />
        {game.cleared && game.stars !== null && (
          <ClearPanel
            stars={game.stars}
            detail={t('lightsOff.clearDetail', { moves: game.board.moves, min: game.minMoves })}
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
    // 작은 판에서도 클리어 패널이 잘리지 않을 높이
    minHeight: 320,
    justifyContent: 'center',
  },
});
