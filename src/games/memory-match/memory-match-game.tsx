import { StyleSheet, View } from 'react-native';

import { useSoundSet } from '@/feedback';

import { GameLayout } from '../game-layout';
import { BoardView } from './board-view';
import { ClearPanel } from './clear-panel';
import { memoryMatchSounds } from './sounds';
import { StagePicker } from './stage-picker';
import { StatusBar } from './status-bar';
import { TimeUpPanel } from './time-up-panel';
import { useMemoryMatch } from './use-memory-match';

const MAX_WIDTH = 420;

// 짝 맞추기 화면: 위에 고정(스테이지 탭, 상태 줄) + 스크롤되는 카드 판, 결과 패널(클리어 / 시간 초과)
export function MemoryMatchGame() {
  useSoundSet(memoryMatchSounds);
  const game = useMemoryMatch();

  return (
    <GameLayout
      maxWidth={MAX_WIDTH}
      top={
        <>
          <StagePicker
            stageId={game.stage.id}
            bestResults={game.bestResults}
            onSelect={game.selectStage}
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
            attempts={game.board.attempts}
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
