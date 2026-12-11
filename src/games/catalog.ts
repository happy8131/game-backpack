import type { GameInfo } from './types';

// 앱에 들어 있는 게임 목록 (런처 표시 순서)
// minTier: 무료 2개(틱택토, 퍼즐), 베이직은 무료 포함 5개까지, 프리미엄은 전체 (SPEC.md 요금 구조)
// 퍼즐, 카드 게임의 구체적인 종류는 아직 결정 전이라 이름을 일반 명칭으로 둔다.
export const GAME_CATALOG: GameInfo[] = [
  {
    id: 'tic-tac-toe',
    titleKey: 'games.ticTacToe.title',
    descriptionKey: 'games.ticTacToe.description',
    emoji: '⭕',
    minTier: 'free',
  },
  {
    id: 'puzzle',
    titleKey: 'games.puzzle.title',
    descriptionKey: 'games.puzzle.description',
    emoji: '🧩',
    minTier: 'free',
  },
  {
    id: 'card',
    titleKey: 'games.card.title',
    descriptionKey: 'games.card.description',
    emoji: '🃏',
    minTier: 'basic',
  },
  {
    id: 'runner',
    titleKey: 'games.runner.title',
    descriptionKey: 'games.runner.description',
    emoji: '🏃',
    minTier: 'basic',
  },
  {
    id: 'rpg',
    titleKey: 'games.rpg.title',
    descriptionKey: 'games.rpg.description',
    emoji: '🗡️',
    minTier: 'premium',
  },
];

export function findGame(id: string): GameInfo | undefined {
  return GAME_CATALOG.find((game) => game.id === id);
}
