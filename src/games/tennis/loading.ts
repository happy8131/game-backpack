import { preloadSkiaImages } from '../action/use-skia-images';
import type { GameLoadingInfo } from '../loading';
import { TENNIS_SPRITE_SOURCES } from './sprites';

// 테니스 로딩 화면: 위는 밤하늘색, 아래로 갈수록 하드 코트 파랑
export const TENNIS_LOADING: GameLoadingInfo = {
  backgroundTop: '#0f1a2b',
  backgroundBottom: '#2a5c8a',
  accentColor: '#e3f24a',
  tips: ['loading.tennis.tip1', 'loading.tennis.tip2', 'loading.tennis.tip3'],
  // 선수·코트 그림을 미리 불러 둔다 (코드 그림이 잠깐 보였다 바뀌지 않게)
  preload: () => preloadSkiaImages(TENNIS_SPRITE_SOURCES),
};
