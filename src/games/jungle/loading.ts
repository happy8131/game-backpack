import { preloadSkiaImages } from '../action/use-skia-images';
import type { GameLoadingInfo } from '../loading';
import { JUNGLE_SPRITE_SOURCES } from './sprites';

// 정글 모험 로딩 화면: 위는 짙은 숲색, 아래로 밝은 잎색. 그림 파일은 19-3d에서 (지금은 🌴)
export const JUNGLE_LOADING: GameLoadingInfo = {
  backgroundTop: '#0f2a14',
  backgroundBottom: '#3f8a35',
  accentColor: '#ffd23f',
  tips: ['loading.jungle.tip1', 'loading.jungle.tip2', 'loading.jungle.tip3', 'loading.jungle.tip4', 'loading.jungle.tip5', 'loading.jungle.tip6'],
  // 주인공·탈 동물 그림을 미리 불러 둔다
  preload: () => preloadSkiaImages(JUNGLE_SPRITE_SOURCES),
};
