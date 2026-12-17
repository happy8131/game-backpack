import type { GameInfo } from './types';

// 앱에 들어 있는 게임 목록 (런처 표시 순서)
// 등급은 SPEC.md 1차 요금 구조 기준: 출시 게임 5개 중 무료 3개(틱택토, 짝 맞추기, 불 끄기), 나머지 2개는 베이직.
// 베이직 게임도 무료 사용자가 앞 스테이지는 할 수 있다(trialStages: 러너 5, 비행기 슈팅 4, 버블 해달 5, 로드 레이서 3).
// RPG는 출시 후 프리미엄으로 추가할 게임이라 지금은 숨긴다(hidden).
// id는 진행 기록 저장에도 쓰이므로 정한 뒤에는 바꾸지 않는다.
export const GAME_CATALOG: GameInfo[] = [
  {
    id: 'tic-tac-toe',
    titleKey: 'games.ticTacToe.title',
    descriptionKey: 'games.ticTacToe.description',
    emoji: '⭕',
    minTier: 'free',
  },
  {
    id: 'memory-match',
    titleKey: 'games.memoryMatch.title',
    descriptionKey: 'games.memoryMatch.description',
    emoji: '🃏',
    minTier: 'free',
  },
  {
    id: 'lights-off',
    titleKey: 'games.lightsOff.title',
    descriptionKey: 'games.lightsOff.description',
    emoji: '💡',
    minTier: 'free',
  },
  {
    id: 'runner',
    trialStages: 5,
    titleKey: 'games.runner.title',
    descriptionKey: 'games.runner.description',
    emoji: '🏃',
    minTier: 'basic',
  },
  {
    id: 'sky-shooter',
    trialStages: 4,
    titleKey: 'games.skyShooter.title',
    descriptionKey: 'games.skyShooter.description',
    emoji: '✈️',
    minTier: 'basic',
  },
  {
    id: 'bubble-otter',
    trialStages: 5,
    titleKey: 'games.bubbleOtter.title',
    descriptionKey: 'games.bubbleOtter.description',
    emoji: '🦦',
    minTier: 'basic',
  },
  {
    id: 'road-racer',
    trialStages: 3,
    titleKey: 'games.roadRacer.title',
    descriptionKey: 'games.roadRacer.description',
    emoji: '🏎️',
    minTier: 'basic',
  },
  {
    id: 'rpg',
    titleKey: 'games.rpg.title',
    descriptionKey: 'games.rpg.description',
    emoji: '🗡️',
    minTier: 'premium',
    hidden: true,
  },
];

// 런처에 보여줄 공개된 게임 목록
export const VISIBLE_GAMES: GameInfo[] = GAME_CATALOG.filter((game) => !game.hidden);

// 공개된 게임만 찾는다 (숨긴 게임은 주소로 들어와도 "게임을 찾을 수 없어요")
export function findGame(id: string): GameInfo | undefined {
  return VISIBLE_GAMES.find((game) => game.id === id);
}
