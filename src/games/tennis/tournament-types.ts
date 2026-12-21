// 테니스 대회 자료 (2026-12-21, 19-2b): 16명, 4개 조 조별 예선 → 8강 → 4강 → 결승

// 선수: 내 id는 'me' (이름은 화면에서 계정 이름 또는 "손님")
export type TournamentPlayer = { id: string; name: string; rating: number };

// 경기 하나: a, b 선수와 끝난 경기의 결과 (winner가 null이면 아직)
export type TournamentMatch = {
  a: string;
  b: string;
  winner: string | null;
  setsA: number;
  setsB: number;
  pointsA: number;
  pointsB: number;
};

export type KnockoutRound = 'quarter' | 'semi' | 'final';

// 대회가 끝났을 때 내 성적
export type Placement = 'champion' | 'runnerUp' | 'semi' | 'quarter' | 'group';

// 저장 형식이 바뀌면 올린다 (예전 형식으로 저장된 대회는 버린다)
export const TOURNAMENT_VERSION = 2;

export type TournamentState = {
  version: number;
  tournamentId: string;
  players: TournamentPlayer[];
  // 4개 조(A~D) × 4명 (선수 id)
  groups: string[][];
  // draw = 조 추첨 화면, groups = 조별 예선 중, knockout = 토너먼트 중, finished = 끝
  stage: 'draw' | 'groups' | 'knockout' | 'finished';
  // 조마다 경기 6개 (라운드 1: 0-1, 2-3 / 2: 0-2, 1-3 / 3: 0-3, 1-2)
  groupMatches: TournamentMatch[][];
  // 다음에 할 예선 라운드 (0~2), 3이면 예선 끝
  groupRound: number;
  // 8강 4경기, 4강 2경기, 결승 1경기 (아직 정해지지 않은 자리는 '')
  quarter: TournamentMatch[];
  semi: TournamentMatch[];
  final: TournamentMatch[];
  // 8강 자리 이름표 (예: A1, B2)
  quarterSeeds: string[][];
  knockoutRound: KnockoutRound;
  placement: Placement | null;
};

export const GROUP_LETTERS = ['A', 'B', 'C', 'D'] as const;
