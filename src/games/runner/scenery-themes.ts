import type { RunnerTheme } from './stages';

// 4구간 배경 색 (낮 들판 / 노을 / 밤 / 눈 덮인 산). 그리는 방법은 draw-scenery.ts, 꾸밈(해·별·눈)은 draw-sky-extras.ts

export type SceneryPalette = {
  // 하늘은 위·아래 두 색 띠로 나눠 칠한다
  skyTop: string;
  skyBottom: string;
  cloud: string;
  hillFar: string;
  hillNear: string;
  grass: string;
  dirt: string;
  dirtStripe: string;
};

export const SCENERY_PALETTES: Record<RunnerTheme, SceneryPalette> = {
  day: {
    skyTop: '#9fd8ff',
    skyBottom: '#d4efff',
    cloud: '#ffffff',
    hillFar: '#9fd38a',
    hillNear: '#7cc464',
    grass: '#5bb04a',
    dirt: '#a0743f',
    dirtStripe: '#8b5a2b',
  },
  sunset: {
    skyTop: '#f47b6b',
    skyBottom: '#ffc58a',
    cloud: '#ffd9c2',
    hillFar: '#b5678f',
    hillNear: '#8a4a73',
    grass: '#6a8a3a',
    dirt: '#8a5a35',
    dirtStripe: '#6e4425',
  },
  night: {
    skyTop: '#0b1330',
    skyBottom: '#23305e',
    cloud: '#3a4775',
    hillFar: '#22335a',
    hillNear: '#18264a',
    grass: '#2f5a3a',
    dirt: '#4a3a2a',
    dirtStripe: '#3a2c1f',
  },
  snow: {
    skyTop: '#a9c3dc',
    skyBottom: '#e3edf6',
    cloud: '#f5f8fb',
    hillFar: '#c9d6e3',
    hillNear: '#e8eef4',
    grass: '#f7fafc',
    dirt: '#8c99a8',
    dirtStripe: '#74828f',
  },
};
