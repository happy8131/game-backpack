import type { MessageKey } from '@/i18n';

// 게임을 열 때 보여 주는 로딩 화면 정보 (액션 게임, 2026-12-18 사용자 결정).
// 게임마다 위→아래 배경 그라데이션, 강조색, 돌아가며 보여 줄 게임 방법 팁을 정한다.
// 가운데 작은 그림은 홈 화면 카드와 같은 게임 썸네일(GameInfo.thumbnail)을 쓴다
export type GameLoadingInfo = {
  // 배경 위쪽 색, 아래쪽 색 ('#rrggbb')
  backgroundTop: string;
  backgroundBottom: string;
  // 진행 막대, "눌러서 시작" 글자 색
  accentColor: string;
  tips: readonly MessageKey[];
  // 게임 그림을 미리 불러 둔다 (그림이 있는 게임만). 다 불러와야 "눌러서 시작"이 나온다
  preload?: () => Promise<void>;
};
