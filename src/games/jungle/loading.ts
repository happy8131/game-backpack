import type { GameLoadingInfo } from '../loading';

// 정글 모험 로딩 화면: 위는 짙은 숲색, 아래로 밝은 잎색. 그림 파일은 19-3d에서 (지금은 🌴)
export const JUNGLE_LOADING: GameLoadingInfo = {
  backgroundTop: '#0f2a14',
  backgroundBottom: '#3f8a35',
  accentColor: '#ffd23f',
  tips: ['loading.jungle.tip1', 'loading.jungle.tip2', 'loading.jungle.tip3', 'loading.jungle.tip4', 'loading.jungle.tip5', 'loading.jungle.tip6'],
};
