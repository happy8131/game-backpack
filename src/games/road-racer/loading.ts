import { preloadSkiaImages } from '../action/use-skia-images';
import type { GameLoadingInfo } from '../loading';
import { RACER_SPRITE_SOURCES } from './sprites';

// 로드 레이서 로딩 화면: 위는 어두운 밤색, 아래로 갈수록 게임 색
export const ROAD_RACER_LOADING: GameLoadingInfo = {
  backgroundTop: '#121318',
  backgroundBottom: '#7a3510',
  accentColor: '#ff9a3c',
  tips: ['loading.roadRacer.tip1', 'loading.roadRacer.tip2', 'loading.roadRacer.tip3'],
  preload: () => preloadSkiaImages(RACER_SPRITE_SOURCES),
};
