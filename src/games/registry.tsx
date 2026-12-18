import type { AudioSource } from 'expo-audio';
import type { ReactElement } from 'react';

import { BUBBLE_OTTER_MUSIC, BubbleOtterGame } from './bubble-otter';
import { LightsOffGame } from './lights-off';
import { MemoryMatchGame } from './memory-match';
import { ROAD_RACER_MUSIC, RoadRacerGame } from './road-racer';
import { RUNNER_MUSIC, RunnerGame } from './runner';
import { SKY_SHOOTER_MUSIC, SkyShooterGame } from './sky-shooter';
import { TicTacToeGame } from './tic-tac-toe';

// 게임 하나가 공통 화면에 알려 주는 것: 화면을 그리는 함수, 게임 중 배경음,
// 열 때 로딩 화면이 필요한지 (Skia 캔버스를 쓰는 액션 게임: 앱을 새로 불러온 뒤 첫 진입이 무거움)
type GameModule = {
  render: () => ReactElement;
  music: AudioSource | null;
  loading?: boolean;
};

// 게임 id → 게임 모듈. 아직 만들지 않은 게임은 여기에 없다.
// 틱택토, 짝 맞추기, 불 끄기는 배경음 없음 (2026-12-14 결정).
const GAME_MODULES: Record<string, GameModule> = {
  'tic-tac-toe': { render: () => <TicTacToeGame />, music: null },
  'memory-match': { render: () => <MemoryMatchGame />, music: null },
  'lights-off': { render: () => <LightsOffGame />, music: null },
  runner: { render: () => <RunnerGame />, music: RUNNER_MUSIC, loading: true },
  'sky-shooter': { render: () => <SkyShooterGame />, music: SKY_SHOOTER_MUSIC, loading: true },
  'bubble-otter': { render: () => <BubbleOtterGame />, music: BUBBLE_OTTER_MUSIC, loading: true },
  'road-racer': { render: () => <RoadRacerGame />, music: ROAD_RACER_MUSIC, loading: true },
};

// 게임 화면을 그린다. 등록되지 않은 게임이면 null.
export function renderGame(id: string): ReactElement | null {
  return GAME_MODULES[id]?.render() ?? null;
}

// 게임의 배경음. 등록되지 않았거나 곡이 없으면 null.
export function getGameMusic(id: string): AudioSource | null {
  return GAME_MODULES[id]?.music ?? null;
}

// 열 때 로딩 화면을 먼저 보여 줄 게임인지
export function needsGameLoading(id: string): boolean {
  return GAME_MODULES[id]?.loading === true;
}
