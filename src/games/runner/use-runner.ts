import { useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { createTouchInput } from '../action/touch-input';
import { useGameLoop } from '../action/use-game-loop';
import { usePause } from '../action/use-pause';
import { getStageResults, recordStageResult, useStageResults } from '../stage-progress';
import {
  calculateStars,
  getNextStage,
  getStageNumber,
  getStartStage,
  isStageUnlocked,
  type StarCount,
} from '../stages';
import { playRunnerFeedback } from './feedback';
import { MAX_HEARTS } from './physics';
import { findRunnerStage, RUNNER_GAME_ID, RUNNER_STAGES } from './stages';
import { stepRunner } from './step';
import { createRunnerWorld, type RunnerEvent, type RunnerPhase } from './world';

// 화면(React)에 보여 줄 상태. 매 프레임 바뀌는 값(위치 등)은 캔버스가 직접 그리고, 여기에는 사건으로 바뀌는 것만 둔다.
type RoundState = {
  stageId: string;
  // 몇 번째 판인지 (새 판마다 1씩 늘어남)
  number: number;
  phase: RunnerPhase;
  hearts: number;
  // 클리어했을 때의 부딪힌 횟수와 별
  result: { hits: number; stars: StarCount } | null;
};

function createRoundState(stageId: string, number: number): RoundState {
  return { stageId, number, phase: 'ready', hearts: MAX_HEARTS, result: null };
}

// 러너 진행 상태: 스테이지 차례대로 열기, 게임 반복, 사건(점프·부딪힘·클리어·실패) 처리, 일시정지, 다시 하기
export function useRunner() {
  const bestResults = useStageResults(RUNNER_GAME_ID);
  // 처음 열면 아직 못 깬 첫 코스부터
  const [round, setRound] = useState<RoundState>(() =>
    createRoundState(getStartStage(RUNNER_STAGES, getStageResults(RUNNER_GAME_ID)).id, 0)
  );
  const stage = findRunnerStage(round.stageId);
  const world = useSharedValue(createRunnerWorld(stage));
  const input = useSharedValue(createTouchInput());
  const { paused, pause, resume } = usePause();

  // 일시정지는 달리는 중에만 의미가 있다 (준비·결과 화면에서는 움직임 효과를 계속 보여 준다)
  const effectivePaused = paused && round.phase === 'running';

  const handleEvents = (events: RunnerEvent[]) => {
    for (const event of events) {
      playRunnerFeedback(event);
      switch (event.type) {
        case 'start':
          // 준비 중에 앱이 백그라운드로 갔다 와서 멈춤 표시가 남아 있으면 풀고 시작한다
          resume();
          setRound((current) => ({ ...current, phase: 'running' }));
          break;
        case 'hit':
          setRound((current) => ({ ...current, hearts: event.hearts }));
          break;
        case 'fail':
          setRound((current) => ({ ...current, phase: 'failed', hearts: 0 }));
          break;
        case 'clear': {
          const stars = calculateStars(event.hits, stage.stars);
          recordStageResult(RUNNER_GAME_ID, { stageId: stage.id, stars, score: event.hits });
          setRound((current) => ({ ...current, phase: 'cleared', result: { hits: event.hits, stars } }));
          break;
        }
      }
    }
  };

  useGameLoop({ world, input, step: stepRunner, running: !effectivePaused, onEvents: handleEvents });

  // 코스를 처음부터 새로 시작한다
  const startStage = (stageId: string) => {
    world.set(createRunnerWorld(findRunnerStage(stageId)));
    input.set(createTouchInput());
    setRound((current) => createRoundState(stageId, current.number + 1));
    resume();
  };

  const selectStage = (stageId: string) => {
    if (!isStageUnlocked(RUNNER_STAGES, bestResults, stageId)) return;
    startStage(stageId);
  };

  const nextStage = getNextStage(RUNNER_STAGES, stage.id);

  return {
    stage,
    stageNumber: getStageNumber(RUNNER_STAGES, stage.id) ?? 1,
    bestResults,
    world,
    input,
    roundNumber: round.number,
    phase: round.phase,
    hearts: round.hearts,
    result: round.result,
    paused: effectivePaused,
    pause,
    resume,
    restart: () => startStage(stage.id),
    selectStage,
    // 방금 깬 코스의 다음 코스 (마지막이면 null)
    goToNextStage: round.phase === 'cleared' && nextStage ? () => selectStage(nextStage.id) : null,
  };
}
