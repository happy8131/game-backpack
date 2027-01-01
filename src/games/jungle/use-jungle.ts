import { useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { createTouchInput } from '../action/touch-input';
import { useGameLoop } from '../action/use-game-loop';
import { usePause } from '../action/use-pause';
import { calculateScoreStars } from '../score-stars';
import { getStageResults, recordStageResult, useStageResults } from '../stage-progress';
import { useStageSession } from '../stage-session';
import { getSessionStartStage } from '../stage-start';
import { getNextStage, getStageNumber, getStarTotals, isStageUnlocked, type StarCount } from '../stages';
import { playJungleFeedback } from './feedback';
import type { MapNodeState } from './map-node';
import { START_LIVES } from './physics';
import { countFruits, getJungleBaseScore } from './scoring';
import {
  DEV_UNLOCK_ALL_STAGES,
  findJungleStage,
  isStageBuilt,
  JUNGLE_GAME_ID,
  JUNGLE_MAX_STARS,
  JUNGLE_STAGES,
  stagesOfWorld,
  worldIndexOf,
  type JungleStage,
} from './stages';
import { stepJungle } from './step';
import { createJungleWorld, type CarryKind, type DownReason, type JungleEvent, type JunglePhase } from './world';
import type { HeroKind } from './heroes';
import type { JungleLevel } from './level';
import type { RideKind } from './ride-specs';

// 화면(React)에 보여 줄 상태. 매 프레임 바뀌는 값은 캔버스가 직접 그리고, 여기에는 사건으로 바뀌는 것만 둔다
type RoundState = {
  stageId: string;
  number: number;
  phase: JunglePhase;
  // 남은 목숨 (🎈)
  lives: number;
  score: number;
  // 들고 있는 물건 (구르기 버튼 그림), 빈손이면 null
  carrying: CarryKind | null;
  // 앞 주인공, 짝이 있는지 (바꾸기 버튼), 탄 동물 (구르기 버튼 모양)
  hero: HeroKind;
  hasPartner: boolean;
  ride: RideKind | null;
  failReason: DownReason | null;
  // 이번 판에 모은 글자 조각 (정·글·모·험 차례)
  letters: boolean[];
  result: { score: number; fruits: number; hits: number; stars: StarCount } | null;
};

function createRoundState(stageId: string, number: number): RoundState {
  return {
    stageId,
    number,
    phase: 'ready',
    lives: START_LIVES,
    score: 0,
    carrying: null,
    hero: 'bear',
    hasPartner: false,
    ride: null,
    failReason: null,
    letters: [false, false, false, false],
    result: null,
  };
}

// 아직 코스를 안 만든 칸(6~20)이면 만든 것 중 마지막으로
function playableStage(stage: JungleStage): JungleStage {
  if (isStageBuilt(stage)) return stage;
  const built = JUNGLE_STAGES.filter(isStageBuilt);
  return built[built.length - 1];
}

function levelOf(stage: JungleStage): JungleLevel {
  return playableStage(stage).config.level as JungleLevel;
}

// 정글 모험 진행 상태: 스테이지 열기, 게임 반복, 사건 처리, 일시정지, 다시 하기
export function useJungle() {
  const bestResults = useStageResults(JUNGLE_GAME_ID);
  const session = useStageSession();
  const [round, setRound] = useState<RoundState>(() =>
    createRoundState(
      playableStage(getSessionStartStage(JUNGLE_STAGES, getStageResults(JUNGLE_GAME_ID), session) as JungleStage).id,
      0
    )
  );
  const stage = findJungleStage(round.stageId);
  const level = levelOf(stage);
  const baseScore = getJungleBaseScore(level);
  const world = useSharedValue(createJungleWorld(level));
  const input = useSharedValue(createTouchInput());
  const { paused, pause, resume } = usePause();
  // 지도 화면 (19-3c1): 들어오면 먼저 지도. 지도에서 고른 자리, 보고 있는 월드, 막 깬 스테이지(걸어가기)
  const [view, setView] = useState<'map' | 'play'>('map');
  const [mapStageId, setMapStageId] = useState(round.stageId);
  const [mapWorld, setMapWorld] = useState(() => worldIndexOf(stage));
  const [arrivalStageId, setArrivalStageId] = useState<string | null>(null);

  const effectivePaused = paused && (round.phase === 'running' || round.phase === 'down');

  const handleEvents = (events: JungleEvent[]) => {
    for (const event of events) {
      playJungleFeedback(event);
      switch (event.type) {
        case 'start':
          resume();
          setRound((current) => ({ ...current, phase: 'running' }));
          break;
        case 'fruit':
        case 'defeat':
        case 'ram':
          setRound((current) => ({ ...current, score: event.score }));
          break;
        case 'grab':
          setRound((current) => ({ ...current, carrying: event.kind }));
          break;
        case 'throw':
        // 든 코코넛으로 적을 잡으면 깨져서 빈손이 된다
        case 'coconutBreak':
          setRound((current) => ({ ...current, carrying: null }));
          break;
        case 'team':
          // 탔거나 바뀌면 들고 있던 코코넛은 놓친다 (깨짐 사건이 따로 오지만 같이 비워 둔다)
          setRound((current) => ({
            ...current,
            hero: event.hero,
            hasPartner: event.hasPartner,
            ride: event.ride,
            carrying: event.ride !== null ? null : current.carrying,
          }));
          break;
        case 'lifeUp':
          setRound((current) => ({ ...current, lives: event.lives }));
          break;
        case 'letter':
          setRound((current) => ({ ...current, letters: current.letters.map((taken, index) => taken || index === event.index) }));
          break;
        case 'down':
          setRound((current) => ({ ...current, phase: 'down', lives: event.lives, score: event.score, carrying: null }));
          break;
        case 'respawn':
          setRound((current) => ({ ...current, phase: 'running' }));
          break;
        case 'fail':
          setRound((current) => ({ ...current, phase: 'failed', lives: 0, failReason: event.reason }));
          break;
        case 'clear': {
          const stars = calculateScoreStars(event.score, baseScore, stage.stars);
          recordStageResult(JUNGLE_GAME_ID, { stageId: stage.id, stars, score: event.score }, true);
          const result = { score: event.score, fruits: event.fruits, hits: event.hits, stars };
          setRound((current) => ({ ...current, phase: 'cleared', score: event.score, carrying: null, result }));
          break;
        }
      }
    }
  };

  useGameLoop({ world, input, step: stepJungle, running: view === 'play' && !effectivePaused, onEvents: handleEvents });

  const startStage = (stageId: string) => {
    world.set(createJungleWorld(levelOf(findJungleStage(stageId))));
    input.set(createTouchInput());
    setRound((current) => createRoundState(stageId, current.number + 1));
    resume();
  };

  // 지도 자리 상태: 🔜 안 만듦 / 🔒 구독 밖 / 깸 / 열림 / 아직 닫힘
  const getNodeState = (target: JungleStage): MapNodeState => {
    if (!isStageBuilt(target)) return 'soon';
    if (!session.canPlayStage(JUNGLE_STAGES.indexOf(target))) return 'locked';
    if (bestResults.has(target.id)) return 'cleared';
    if (DEV_UNLOCK_ALL_STAGES || isStageUnlocked(JUNGLE_STAGES, bestResults, target.id)) return 'open';
    return 'closed';
  };

  // 다음 월드는 앞 월드 보스를 깨야 넘겨 볼 수 있다
  const canEnterWorld = (worldIndex: number) =>
    DEV_UNLOCK_ALL_STAGES || isStageUnlocked(JUNGLE_STAGES, bestResults, stagesOfWorld(worldIndex)[0].id);

  const pressMapStage = (target: JungleStage) => {
    const state = getNodeState(target);
    if (state === 'locked') {
      session.showSubscribeGuide();
      return;
    }
    if (state === 'cleared' || state === 'open') setMapStageId(target.id);
  };

  // 월드를 넘기면 그 월드에서 아직 못 깬 첫 자리에 선다
  const changeMapWorld = (worldIndex: number) => {
    const stages = stagesOfWorld(worldIndex);
    const target = stages.find((item) => !bestResults.has(item.id)) ?? stages[stages.length - 1];
    setArrivalStageId(null);
    setMapWorld(worldIndex);
    setMapStageId(target.id);
  };

  const mapStage = findJungleStage(mapStageId);
  const mapStageState = getNodeState(mapStage);
  const canStartFromMap = arrivalStageId === null && (mapStageState === 'cleared' || mapStageState === 'open');

  const startFromMap = () => {
    if (!canStartFromMap) return;
    startStage(mapStage.id);
    setView('play');
  };

  // 게임에서 지도로 (일시정지·실패 창의 🗺️)
  const openMap = () => {
    setArrivalStageId(null);
    setMapWorld(worldIndexOf(stage));
    setMapStageId(stage.id);
    setView('map');
  };

  // 클리어 창 "다음": 지도로 돌아가 깬 자리에 얼굴이 나오고 다음 자리로 걸어간다 (광고는 그 전에)
  const nextStage = getNextStage(JUNGLE_STAGES, stage.id) as JungleStage | null;
  const canGoNext = round.phase === 'cleared' && nextStage !== null;
  const goToMapAfterClear = () =>
    session.beforeNextStage(() => {
      setMapWorld(worldIndexOf(stage));
      setMapStageId(stage.id);
      setArrivalStageId(stage.id);
      setView('map');
    });

  const arriveOnMap = (stageId: string, worldIndex: number) => {
    setMapWorld(worldIndex);
    setMapStageId(stageId);
    setArrivalStageId(null);
  };

  return {
    stage,
    stageNumber: getStageNumber(JUNGLE_STAGES, stage.id) ?? 1,
    worldIndex: worldIndexOf(stage),
    isBossStage: level.boss != null,
    bestResults,
    world,
    input,
    roundNumber: round.number,
    phase: round.phase,
    lives: round.lives,
    score: round.score,
    carrying: round.carrying,
    hero: round.hero,
    hasPartner: round.hasPartner,
    ride: round.ride,
    totalFruits: countFruits(level),
    failReason: round.failReason,
    result: round.result,
    paused: effectivePaused,
    pause,
    resume,
    letters: round.letters,
    restart: () => startStage(stage.id),
    goToNextStage: canGoNext ? goToMapAfterClear : null,
    // 지도
    view,
    openMap,
    map: {
      worldIndex: mapWorld,
      selectedStageId: mapStage.id,
      arrivalStageId,
      getNodeState,
      canEnterWorld,
      pressStage: pressMapStage,
      changeWorld: changeMapWorld,
      arrive: arriveOnMap,
      canStart: canStartFromMap,
      start: startFromMap,
      stars: getStarTotals(JUNGLE_STAGES, bestResults, JUNGLE_MAX_STARS),
    },
  };
}
