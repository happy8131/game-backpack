import type { AudioSource } from 'expo-audio';
import type { ReactElement } from 'react';

import { BUBBLE_OTTER_LOADING, BUBBLE_OTTER_MUSIC, BubbleOtterGame } from './bubble-otter';
import { JUNGLE_LOADING, JungleGame } from './jungle';
import { LightsOffGame } from './lights-off';
import type { GameLoadingInfo } from './loading';
import { MemoryMatchGame } from './memory-match';
import { NumberSlideGame } from './number-slide';
import { ROAD_RACER_LOADING, ROAD_RACER_MUSIC, RoadRacerGame } from './road-racer';
import { RUNNER_LOADING, RUNNER_MUSIC, RunnerGame } from './runner';
import { SKY_SHOOTER_LOADING, SKY_SHOOTER_MUSIC, SkyShooterGame } from './sky-shooter';
import { TENNIS_LOADING, TENNIS_MUSIC, TennisGame } from './tennis';
import { TicTacToeGame } from './tic-tac-toe';

// 게임 하나가 공통 화면에 알려 주는 것: 화면을 그리는 함수, 게임 중 배경음,
// 열 때 보여 줄 로딩 화면 (액션 게임: 게임마다 배경색·대표 그림·팁, 눌러서 시작. 2026-12-18 사용자 결정)
type GameModule = {
  render: () => ReactElement;
  music: AudioSource | null;
  loading?: GameLoadingInfo;
};

// 게임 id → 게임 모듈. 아직 만들지 않은 게임은 여기에 없다.
// 틱택토, 짝 맞추기, 불 끄기, 숫자 밀기는 배경음 없음 (2026-12-14 결정).
const GAME_MODULES: Record<string, GameModule> = {
  'tic-tac-toe': { render: () => <TicTacToeGame />, music: null },
  'memory-match': { render: () => <MemoryMatchGame />, music: null },
  'lights-off': { render: () => <LightsOffGame />, music: null },
  'number-slide': { render: () => <NumberSlideGame />, music: null },
  runner: { render: () => <RunnerGame />, music: RUNNER_MUSIC, loading: RUNNER_LOADING },
  'sky-shooter': { render: () => <SkyShooterGame />, music: SKY_SHOOTER_MUSIC, loading: SKY_SHOOTER_LOADING },
  'bubble-otter': { render: () => <BubbleOtterGame />, music: BUBBLE_OTTER_MUSIC, loading: BUBBLE_OTTER_LOADING },
  'road-racer': { render: () => <RoadRacerGame />, music: ROAD_RACER_MUSIC, loading: ROAD_RACER_LOADING },
  // 테니스 배경음은 19-2c
  tennis: { render: () => <TennisGame />, music: TENNIS_MUSIC, loading: TENNIS_LOADING },
  // 정글 모험 배경음은 19-3d
  // 정글 모험은 월드·보스마다 곡이 달라 게임 안에서 튼다 (jungle/sounds.ts)
  jungle: { render: () => <JungleGame />, music: null, loading: JUNGLE_LOADING },
};

// 게임 화면을 그린다. 등록되지 않은 게임이면 null.
export function renderGame(id: string): ReactElement | null {
  return GAME_MODULES[id]?.render() ?? null;
}

// 게임의 배경음. 등록되지 않았거나 곡이 없으면 null.
export function getGameMusic(id: string): AudioSource | null {
  return GAME_MODULES[id]?.music ?? null;
}

// 열 때 먼저 보여 줄 로딩 화면 정보. 로딩 화면이 없는 게임(퍼즐)은 null
export function getGameLoading(id: string): GameLoadingInfo | null {
  return GAME_MODULES[id]?.loading ?? null;
}
