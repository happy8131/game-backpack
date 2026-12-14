import { StyleSheet, View } from 'react-native';

import { useSoundSet } from '@/feedback';
import { useI18n } from '@/i18n';

import { GameLayout } from '../game-layout';
import { ClearPanel } from '../ui/clear-panel';
import { StagePicker } from '../ui/stage-picker';
import { BoardView } from './board-view';
import { memoryMatchSounds } from './sounds';
import { MEMORY_MATCH_STAGES } from './stages';
import { StatusBar } from './status-bar';
import { TimeUpPanel } from './time-up-panel';
import { useMemoryMatch } from './use-memory-match';

const MAX_WIDTH = 420;

// 짝 맞추기 화면: 위에 고정(스테이지 탭, 상태 줄) + 스크롤되는 카드 판, 결과 패널(클리어 / 시간 초과)
export function MemoryMatchGame() {
  useSoundSet(memoryMatchSounds);
  const game = useMemoryMatch();
  const { t } = useI18n();

  return (
    <GameLayout
      maxWidth={MAX_WIDTH}
      top={
        <>
          <StagePicker
            stages={MEMORY_MATCH_STAGES}
            stageId={game.stage.id}
            bestResults={game.bestResults}
            onSelect={game.selectStage}
            getLabel={({ config }) => `${config.columns}×${config.rows}`}
            getAccessibilityLabel={({ config }, number, stars) =>
              t('memoryMatch.stageOptionWithStars', { number, columns: config.columns, rows: config.rows, stars })
            }
          />
          <StatusBar
            stageNumber={game.stageNumber}
            remainingSeconds={game.remainingSeconds}
            attempts={game.board.attempts}
          />
        </>
      }>
      <View style={styles.boardArea}>
        <BoardView
          key={game.roundNumber}
          board={game.board}
          size={game.stage.config}
          locked={game.locked}
          onPressCard={game.pressCard}
        />
        {game.cleared && game.stars !== null && (
          <ClearPanel
            stars={game.stars}
            detail={t('memoryMatch.attempts', { count: game.board.attempts })}
            onRestart={game.restart}
            onNextStage={game.goToNextStage}
          />
        )}
        {game.timedOut && <TimeUpPanel onRestart={game.restart} />}
      </View>
    </GameLayout>
  );
}

const styles = StyleSheet.create({
  boardArea: {
    width: '100%',
    // 작은 판(4x3)에서도 결과 패널이 잘리지 않을 높이
    minHeight: 320,
    justifyContent: 'center',
  },
});
