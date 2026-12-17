import type { RacerTheme } from './stages';

// 구간별 색 (해안 도로·사막·눈길·네온 도시, 18-4e)
export type RacerPalette = {
  grass: string;
  grassStripe: string;
  road: string;
  roadEdge: string;
  curbA: string;
  curbB: string;
  line: string;
  // 길가 장식 두 색 (해안: 야자수 줄기·잎, 사막: 선인장, 눈길: 줄기·전나무, 네온: 건물·창문 불빛)
  trunk: string;
  leaves: string;
  // 한쪽 가장자리 띠 (해안: 바다, 사막: 모래 언덕, 눈길: 언 호수, 네온: 운하)
  sea: string;
  seaLight: string;
  // 빙판, 갈림길 편한 길의 울퉁불퉁한 무늬
  ice: string;
  iceShine: string;
  rough: string;
};

export const RACER_PALETTES: Record<RacerTheme, RacerPalette> = {
  coast: {
    grass: '#7cc95a',
    grassStripe: '#70bd4f',
    road: '#5c6270',
    roadEdge: '#4d525e',
    curbA: '#e5484d',
    curbB: '#f4f4f4',
    line: '#f4f4f4',
    trunk: '#9a6b3d',
    leaves: '#2f9e44',
    sea: '#3fa7d6',
    seaLight: '#8fd3f4',
    ice: '#c5f6fa',
    iceShine: '#ffffff',
    rough: '#4d525e',
  },
  desert: {
    grass: '#e9c46a',
    grassStripe: '#e0b85c',
    road: '#6f6660',
    roadEdge: '#5e5650',
    curbA: '#d9480f',
    curbB: '#fff4e6',
    line: '#fff4e6',
    trunk: '#2b8a3e',
    leaves: '#51cf66',
    sea: '#f4d58d',
    seaLight: '#fff3bf',
    ice: '#c5f6fa',
    iceShine: '#ffffff',
    rough: '#5e5650',
  },
  snow: {
    grass: '#f1f3f5',
    grassStripe: '#e7ebef',
    road: '#6c7480',
    roadEdge: '#5a616c',
    curbA: '#1c7ed6',
    curbB: '#f8f9fa',
    line: '#ffd43b',
    trunk: '#6b4b3a',
    leaves: '#2b8a3e',
    sea: '#a5d8ff',
    seaLight: '#e7f5ff',
    ice: '#c5f6fa',
    iceShine: '#ffffff',
    rough: '#5a616c',
  },
  neon: {
    grass: '#1c1b3a',
    grassStripe: '#23224a',
    road: '#2b2d42',
    roadEdge: '#1f2033',
    curbA: '#f72585',
    curbB: '#4cc9f0',
    line: '#4cc9f0',
    trunk: '#3c2a78',
    leaves: '#ffd60a',
    sea: '#0b0b1e',
    seaLight: '#7209b7',
    ice: '#c5f6fa',
    iceShine: '#ffffff',
    rough: '#45475e',
  },
};
