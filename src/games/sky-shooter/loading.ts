import { preloadSkiaImages } from '../action/use-skia-images';
import type { GameLoadingInfo } from '../loading';
import { SPRITE_SOURCES } from './sprites';

// 비행기 슈팅 로딩 화면: 위는 어두운 밤색, 아래로 갈수록 게임 색
export const SKY_SHOOTER_LOADING: GameLoadingInfo = {
  backgroundTop: '#0b1026',
  backgroundBottom: '#3b2a72',
  accentColor: '#8f7bff',
  tips: ['loading.skyShooter.tip1', 'loading.skyShooter.tip2', 'loading.skyShooter.tip3'],
  preload: () => preloadSkiaImages(SPRITE_SOURCES),
};
