import { preloadSkiaImages } from '../action/use-skia-images';
import type { GameLoadingInfo } from '../loading';
import { BUBBLE_SPRITE_SOURCES } from './sprites';

// 버블 해달 로딩 화면: 위는 어두운 밤색, 아래로 갈수록 게임 색
export const BUBBLE_OTTER_LOADING: GameLoadingInfo = {
  backgroundTop: '#0a1a2a',
  backgroundBottom: '#0e6a80',
  accentColor: '#7fd3ff',
  tips: ['loading.bubbleOtter.tip1', 'loading.bubbleOtter.tip2', 'loading.bubbleOtter.tip3'],
  preload: () => preloadSkiaImages(BUBBLE_SPRITE_SOURCES),
};
