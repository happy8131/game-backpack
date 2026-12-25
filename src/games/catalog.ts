import type { GameInfo } from './types';

// 앱에 들어 있는 게임 목록 (런처 표시 순서)
// 등급은 SPEC.md 요금 구조 기준 (2026-12-21: 무료·구독 둘뿐): 퍼즐 3개(틱택토, 짝 맞추기, 불 끄기)는 무료로 전부,
// 액션 게임(minTier basic = 구독)도 무료 사용자가 앞 스테이지는 할 수 있다(trialStages: 러너 5, 비행기 슈팅 4, 버블 해달 5, 로드 레이서 3).
// RPG는 출시 후 프리미엄으로 추가할 게임이라 지금은 숨긴다(hidden).
// id는 진행 기록 저장에도 쓰이므로 정한 뒤에는 바꾸지 않는다.
export const GAME_CATALOG: GameInfo[] = [
  {
    id: 'tic-tac-toe',
    titleKey: 'games.ticTacToe.title',
    descriptionKey: 'games.ticTacToe.description',
    emoji: '⭕',
    genre: 'puzzle',
    color: '#e5484d',
    thumbnail: require('@/assets/images/thumbnails/tic-tac-toe.jpg'),
    loadingImage: require('@/assets/images/loading/tic-tac-toe.jpg'),
    minTier: 'free',
  },
  {
    id: 'memory-match',
    titleKey: 'games.memoryMatch.title',
    descriptionKey: 'games.memoryMatch.description',
    emoji: '🃏',
    genre: 'puzzle',
    color: '#8e4ec6',
    thumbnail: require('@/assets/images/thumbnails/memory-match.jpg'),
    loadingImage: require('@/assets/images/loading/memory-match.jpg'),
    minTier: 'free',
  },
  {
    id: 'lights-off',
    titleKey: 'games.lightsOff.title',
    descriptionKey: 'games.lightsOff.description',
    emoji: '💡',
    genre: 'puzzle',
    color: '#f5a524',
    thumbnail: require('@/assets/images/thumbnails/lights-off.jpg'),
    loadingImage: require('@/assets/images/loading/lights-off.jpg'),
    minTier: 'free',
  },
  // 숫자 밀기 (2026-12-21, 19-1): 무료 퍼즐
  {
    id: 'number-slide',
    titleKey: 'games.numberSlide.title',
    descriptionKey: 'games.numberSlide.description',
    emoji: '🔢',
    genre: 'puzzle',
    color: '#d9822b',
    thumbnail: require('@/assets/images/thumbnails/number-slide.jpg'),
    loadingImage: require('@/assets/images/loading/number-slide.jpg'),
    minTier: 'free',
  },
  {
    id: 'runner',
    trialStages: 5,
    titleKey: 'games.runner.title',
    descriptionKey: 'games.runner.description',
    emoji: '🏃',
    genre: 'platformer',
    color: '#3c87f7',
    thumbnail: require('@/assets/images/thumbnails/runner.jpg'),
    loadingImage: require('@/assets/images/loading/runner.jpg'),
    minTier: 'basic',
  },
  {
    id: 'sky-shooter',
    trialStages: 4,
    titleKey: 'games.skyShooter.title',
    descriptionKey: 'games.skyShooter.description',
    emoji: '✈️',
    genre: 'shooter',
    color: '#1d3a8a',
    thumbnail: require('@/assets/images/thumbnails/sky-shooter.jpg'),
    loadingImage: require('@/assets/images/loading/sky-shooter.jpg'),
    minTier: 'basic',
  },
  {
    id: 'bubble-otter',
    trialStages: 5,
    titleKey: 'games.bubbleOtter.title',
    descriptionKey: 'games.bubbleOtter.description',
    emoji: '🦦',
    genre: 'arcadeShooter',
    color: '#0e9fb8',
    thumbnail: require('@/assets/images/thumbnails/bubble-otter.jpg'),
    loadingImage: require('@/assets/images/loading/bubble-otter.jpg'),
    minTier: 'basic',
  },
  {
    id: 'road-racer',
    trialStages: 3,
    titleKey: 'games.roadRacer.title',
    descriptionKey: 'games.roadRacer.description',
    emoji: '🏎️',
    genre: 'racing',
    color: '#f76b15',
    thumbnail: require('@/assets/images/thumbnails/road-racer.jpg'),
    loadingImage: require('@/assets/images/loading/road-racer.jpg'),
    minTier: 'basic',
  },
  // 테니스 (2026-12-21, 19-2): 대회 하나, 8강까지 무료·4강부터 구독 (내 경기 차례 0~5 중 앞 4개, 2026-12-22 사용자 결정)
  {
    id: 'tennis',
    trialStages: 4,
    titleKey: 'games.tennis.title',
    descriptionKey: 'games.tennis.description',
    thumbnail: require('@/assets/images/thumbnails/tennis.jpg'),
    loadingImage: require('@/assets/images/loading/tennis.jpg'),
    emoji: '🎾',
    genre: 'sports',
    color: '#2f9e44',
    minTier: 'basic',
  },
  // 정글 모험 (가칭, 2026-12-25, 19-3): 플랫포머, 앞 7스테이지 무료(정글 월드 + 동굴 1~2, 2026-12-26 사용자 결정). 썸네일·로딩 그림은 19-3d
  {
    id: 'jungle',
    trialStages: 7,
    titleKey: 'games.jungle.title',
    descriptionKey: 'games.jungle.description',
    emoji: '🌴',
    genre: 'platformer',
    color: '#2f7a3a',
    minTier: 'basic',
  },
  {
    id: 'rpg',
    titleKey: 'games.rpg.title',
    descriptionKey: 'games.rpg.description',
    emoji: '🗡️',
    genre: 'rpg',
    color: '#46a758',
    minTier: 'basic',
    hidden: true,
  },
];

// 런처에 보여줄 공개된 게임 목록
export const VISIBLE_GAMES: GameInfo[] = GAME_CATALOG.filter((game) => !game.hidden);

// 공개된 게임만 찾는다 (숨긴 게임은 주소로 들어와도 "게임을 찾을 수 없어요")
export function findGame(id: string): GameInfo | undefined {
  return VISIBLE_GAMES.find((game) => game.id === id);
}
