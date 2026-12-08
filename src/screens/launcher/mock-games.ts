import type { GameInfo, Tier } from '@/games/types';

// 런처 카드 하나에 필요한 데이터
export type LauncherGame = GameInfo & {
  locked: boolean;
  // 잠긴 경우 열 수 있는 최소 등급
  requiredTier: Tier;
};

// 임시 목업 데이터: 잠금 여부는 4번 작업(구독 등급 기반 계산)에서 실제 로직으로 바꾼다.
// 퍼즐, 카드 게임의 구체적인 종류는 아직 결정 전이라 이름을 일반 명칭으로 둔다.
export const MOCK_LAUNCHER_GAMES: LauncherGame[] = [
  {
    id: 'tic-tac-toe',
    title: '틱택토',
    description: '3x3 칸에 먼저 한 줄을 만들면 승리',
    emoji: '⭕',
    locked: false,
    requiredTier: 'free',
  },
  {
    id: 'puzzle',
    title: '퍼즐',
    description: '준비 중인 퍼즐 게임',
    emoji: '🧩',
    locked: false,
    requiredTier: 'free',
  },
  {
    id: 'card',
    title: '카드',
    description: '준비 중인 카드 게임',
    emoji: '🃏',
    locked: true,
    requiredTier: 'basic',
  },
  {
    id: 'runner',
    title: '러너',
    description: '장애물을 피해 끝까지 달리기',
    emoji: '🏃',
    locked: true,
    requiredTier: 'basic',
  },
  {
    id: 'rpg',
    title: 'RPG',
    description: '프리미엄 대표 2D 모험',
    emoji: '🗡️',
    locked: true,
    requiredTier: 'premium',
  },
];
