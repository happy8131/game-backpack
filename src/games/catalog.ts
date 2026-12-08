import type { GameInfo } from './types';

// 앱에 들어 있는 게임 목록 (런처 표시 순서)
// minTier: 무료 2개(틱택토, 퍼즐), 베이직은 무료 포함 5개까지, 프리미엄은 전체 (SPEC.md 요금 구조)
// 퍼즐, 카드 게임의 구체적인 종류는 아직 결정 전이라 이름을 일반 명칭으로 둔다.
export const GAME_CATALOG: GameInfo[] = [
  {
    id: 'tic-tac-toe',
    title: '틱택토',
    description: '3x3 칸에 먼저 한 줄을 만들면 승리',
    emoji: '⭕',
    minTier: 'free',
  },
  {
    id: 'puzzle',
    title: '퍼즐',
    description: '준비 중인 퍼즐 게임',
    emoji: '🧩',
    minTier: 'free',
  },
  {
    id: 'card',
    title: '카드',
    description: '준비 중인 카드 게임',
    emoji: '🃏',
    minTier: 'basic',
  },
  {
    id: 'runner',
    title: '러너',
    description: '장애물을 피해 끝까지 달리기',
    emoji: '🏃',
    minTier: 'basic',
  },
  {
    id: 'rpg',
    title: 'RPG',
    description: '프리미엄 대표 2D 모험',
    emoji: '🗡️',
    minTier: 'premium',
  },
];

export function findGame(id: string): GameInfo | undefined {
  return GAME_CATALOG.find((game) => game.id === id);
}
