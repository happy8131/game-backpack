import type { GameLoadingInfo } from '../loading';

// 러너 로딩 화면: 위는 어두운 밤색, 아래로 갈수록 게임 색
export const RUNNER_LOADING: GameLoadingInfo = {
  backgroundTop: '#0d1630',
  backgroundBottom: '#2b5fa8',
  accentColor: '#ffd23f',
  tips: ['loading.runner.tip1', 'loading.runner.tip2', 'loading.runner.tip3'],
};
