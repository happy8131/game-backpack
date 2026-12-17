// 구간별 겉모습 (배경·블록 색). 규칙은 같고 그림만 다르다
// 해변 1~5, 동굴 6~10, 산호초 11~15, 폭풍 바다 16~20
export type BubbleTheme = 'beach' | 'cave' | 'coral' | 'storm';

export type TilePalette = {
  block: string;
  dark: string;
  top: string;
  dot: string;
};

export const TILE_PALETTES: Record<BubbleTheme, TilePalette> = {
  // 모래 블록
  beach: { block: '#e3b873', dark: '#c99a55', top: '#f6dca3', dot: '#b9864a' },
  // 동굴 바위
  cave: { block: '#7a6a5c', dark: '#5c4f44', top: '#9c8b7a', dot: '#4a3f37' },
  // 산호 블록
  coral: { block: '#f08a8a', dark: '#d06a6e', top: '#ffb3b0', dot: '#c2556a' },
  // 젖은 나무 갑판
  storm: { block: '#6d5a48', dark: '#4e4034', top: '#8a7560', dot: '#3b3028' },
};
