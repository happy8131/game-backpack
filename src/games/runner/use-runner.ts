import { useMemo, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { createTouchInput } from '../action/touch-input';
import { useGameLoop } from '../action/use-game-loop';
import { usePause } from '../action/use-pause';
import { getStageResults, recordStageResult, useStageResults } from '../stage-progress';
import { useStageSession } from '../stage-session';
import { getSessionStartStage } from '../stage-start';
import { calculateScoreStars } from '../score-stars';
import {
  getNextStage,
  getStageNumber,
  isStageUnlocked,
  type StarCount,
} from '../stages';
import type { BossKind } from './boss-specs';
import { playRunnerFeedback } from './feedback';
import { createCourse } from './course';
import { MAX_HEARTS } from './physics';
import { getRunnerBaseScore } from './scoring';
import { DEV_UNLOCK_ALL_STAGES, findRunnerStage, RUNNER_GAME_ID, RUNNER_STAGES } from './stages';
import { stepRunner } from './step';
import { createRunnerWorld, type DownReason, type RunnerEvent, type RunnerPhase } from './world';

// 화면(React)에 보여 줄 상태. 매 프레임 바뀌는 값(위치 등)은 캔버스가 직접 그리고, 여기에는 사건으로 바뀌는 것만 둔다.
type RoundState = {
  stageId: string;
  // 몇 번째 판인지 (새 판마다 1씩 늘어남)
  number: number;
  phase: RunnerPhase;
  hearts: number;
  score: number;
  // 실패 이유 (마지막에 쓰러진 이유: 부딪힘·구덩이·물·에너지)
  failReason: DownReason | null;
  // 클리어했을 때의 점수, 주운 동전, 부딪힌 횟수와 별
  result: { score: number; coins: number; hits: number; stars: StarCount } | null;
  // 보스 예고 표시: 'near' 보스 방 앞 경고, 보스 종류면 그 보스의 한마디 말풍선 (2026-12-20)
  bossBanner: 'near' | BossKind | null;
};

function createRoundState(stageId: string, number: number): RoundState {
  return { stageId, number, phase: 'ready', hearts: MAX_HEARTS, score: 0, failReason: null, result: null, bossBanner: null };
}

// 러너 진행 상태: 스테이지 차례대로 열기, 게임 반복, 사건(점프·부딪힘·클리어·실패) 처리, 일시정지, 다시 하기
export function useRunner() {
  const bestResults = useStageResults(RUNNER_GAME_ID);
  const session = useStageSession();
  // 처음 열면 아직 못 깬 첫 코스부터
  const [round, setRound] = useState<RoundState>(() =>
    createRoundState(getSessionStartStage(RUNNER_STAGES, getStageResults(RUNNER_GAME_ID), session).id, 0)
  );
  const stage = findRunnerStage(round.stageId);
  // 만점 기준: 이 코스의 동전을 모두 주웠을 때
  const course = useMemo(() => createCourse(stage), [stage]);
  const baseScore = getRunnerBaseScore(course);
  const world = useSharedValue(createRunnerWorld(stage));
  const input = useSharedValue(createTouchInput());
  const { paused, pause, resume } = usePause();

  // 일시정지는 달리는 중에만 의미가 있다 (준비·결과 화면에서는 움직임 효과를 계속 보여 준다)
  const effectivePaused = paused && (round.phase === 'running' || round.phase === 'down');

  const handleEvents = (events: RunnerEvent[]) => {
    for (const event of events) {
      playRunnerFeedback(event);
      switch (event.type) {
        case 'start':
          // 준비 중에 앱이 백그라운드로 갔다 와서 멈춤 표시가 남아 있으면 풀고 시작한다
          resume();
          setRound((current) => ({ ...current, phase: 'running' }));
          break;
        case 'coin':
        case 'smash':
        case 'bossDefeated':
          setRound((current) => ({ ...current, score: event.score }));
          break;
        case 'down':
          // 쓰러짐: 목숨 하나를 잃고 잠시 뒤 중간 지점에서 다시
          setRound((current) => ({ ...current, phase: 'down', hearts: event.hearts, score: event.score, bossBanner: null }));
          break;
        case 'bossNear':
          setRound((current) => ({ ...current, bossBanner: 'near' }));
          break;
        case 'bossIntro':
          setRound((current) => ({ ...current, bossBanner: event.kind }));
          break;
        case 'bossAppear':
        case 'bossFight':
          setRound((current) => ({ ...current, bossBanner: null }));
          break;
        case 'respawn':
          setRound((current) => ({ ...current, phase: 'running' }));
          break;
        case 'fail':
          setRound((current) => ({ ...current, phase: 'failed', hearts: 0, failReason: event.reason }));
          break;
        case 'clear': {
          const stars = calculateScoreStars(event.score, baseScore, stage.stars);
          // 점수가 높을수록 좋은 기록
          recordStageResult(RUNNER_GAME_ID, { stageId: stage.id, stars, score: event.score }, true);
          const result = { score: event.score, coins: event.coins, hits: event.hits, stars };
          setRound((current) => ({ ...current, phase: 'cleared', score: event.score, result }));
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
    // 등급이 모자란 스테이지(무료 맛보기 밖)는 구독 안내를 띄운다
    if (!session.canPlayStage(RUNNER_STAGES.findIndex((stage) => stage.id === stageId))) {
      session.showSubscribeGuide();
      return;
    }
    if (!DEV_UNLOCK_ALL_STAGES && !isStageUnlocked(RUNNER_STAGES, bestResults, stageId)) return;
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
    score: round.score,
    totalCoins: course.coins.length,
    failReason: round.failReason,
    result: round.result,
    bossBanner: round.phase === 'running' ? round.bossBanner : null,
    paused: effectivePaused,
    pause,
    resume,
    restart: () => startStage(stage.id),
    selectStage,
    // 방금 깬 코스의 다음 코스 (마지막이면 null)
    goToNextStage: round.phase === 'cleared' && nextStage ? () => selectStage(nextStage.id) : null,
  };
}
