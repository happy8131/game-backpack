import { COURT, TENNIS_WORLD_SIZE } from './physics';
import { setupServe } from './serve';

// 누구 쪽인지: 나(아래) / 상대(위)
export type Side = 'me' | 'ai';

// 상대 선수 실력 (대회·라운드마다 다르게, 19-2b)
export type Opponent = {
  // 달리기 빠르기 (세계 단위/초)
  speed: number;
  // 내가 친 뒤 움직이기 시작할 때까지 (초)
  reaction: number;
  // 0~1: 높을수록 아웃이 적고, 나갈 공은 잘 보고 안 친다
  accuracy: number;
  // 0~1: 공 빠르기
  power: number;
  // 0~1: 코트 구석으로 얼마나 깊숙이 노리는지
  aimWide: number;
};

export type MatchConfig = {
  opponent: Opponent;
  // 세트 하나: 이 게임 수를 먼저 따면 그 세트를 딴다 (2026-12-22 사용자 결정: 2게임)
  gamesPerSet: number;
  // 이 세트 수를 먼저 따면 승리 (사용자 결정: 모든 경기 3세트 = 2세트 먼저)
  setsToWin: number;
  // 매치 포인트 알림 (2026-12-21 사용자 결정: 8강부터, 연습 경기도)
  callMatchPoint: boolean;
};

export type Player = {
  x: number;
  y: number;
  // 라켓 휘두르는 중이면 남은 시간
  swing: number;
  // 계속 달린 시간 (그림: 뛰는 모습과 다리 바꾸기). 멈추면 0
  run: number;
};

export type Ball = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  // 마지막으로 친 쪽 (공은 그 반대쪽으로 간다)
  lastHitter: Side;
  // 친 뒤 상대 쪽에서 튄 횟수
  bounces: number;
  // 서브로 친 공 (받는 쪽은 한 번 튄 뒤에만 칠 수 있다)
  serve: boolean;
  // 서브가 들어가야 할 서비스 박스가 왼쪽 절반인지 (서버가 선 쪽의 대각선)
  serveBoxLeft: boolean;
  // 점이 끝난 공 (그냥 굴러가게 둔다)
  dead: boolean;
  // 코트에 보이는지 (서브 전에는 서버 손에 있다)
  visible: boolean;
};

export type TennisPhase = 'serve' | 'rally' | 'pointOver' | 'matchOver';

// 점이 끝난 까닭: 아웃 / 네트 / 받는 쪽이 못 침(두 번 튐)
export type PointReason = 'out' | 'net' | 'missed' | 'doubleFault';

// 서브가 맞은 곳 (사용자 요청): 일찍 = 공 윗부분(멀리), 딱 맞음 = 가운데(정확·강하게), 늦게 = 아랫부분(낮고 세게), 너무 늦게 = 네트
export type ServeQuality = 'perfect' | 'long' | 'low' | 'net';

export type Score = {
  mePoints: number;
  aiPoints: number;
  // 지금 세트의 게임 수 (세트가 끝나면 0으로)
  meGames: number;
  aiGames: number;
  meSets: number;
  aiSets: number;
  // 경기 전체에서 몇 번째 점인지 (서브 차례)
  pointNumber: number;
  // 경기 전체에서 딴 점 수 (대회 조 순위 득실에 쓴다)
  meTotal: number;
  aiTotal: number;
};

export type TennisEvent =
  | { type: 'hit'; side: Side; serve: boolean; quality: ServeQuality | null }
  | { type: 'fault'; server: Side }
  | { type: 'bounce'; out: boolean; closeIn: boolean }
  | { type: 'net' }
  | { type: 'point'; winner: Side; reason: PointReason; score: Score; gameWinner: Side | null; setWinner: Side | null }
  | { type: 'serveTurn'; server: Side; matchPoint: Side | null }
  | { type: 'matchEnd'; won: boolean; meSets: number; aiSets: number; meTotal: number; aiTotal: number };

export type TennisWorld = {
  config: MatchConfig;
  phase: TennisPhase;
  // 지금 단계가 된 뒤 흐른 시간
  phaseTime: number;
  me: Player;
  ai: Player;
  ball: Ball;
  server: Side;
  // 서브 공을 올린 뒤 흐른 시간 (-1이면 아직 안 올림)
  toss: number;
  // 0 = 첫 서브, 1 = 세컨드 서브 (폴트 뒤). 세컨드 서브도 폴트면 더블 폴트로 실점
  serveTry: number;
  // 폴트가 나서 잠깐 멈춘 뒤 세컨드 서브로 다시 넣는 중
  faultPending: boolean;
  // 상대가 이번 서브를 칠 때 어긋남 (0이면 딱 맞음, 서브를 올릴 때 정한다)
  aiServeOffset: number;
  // 내가 치기 버튼을 누른 기억 (남은 시간, 0이면 없음)과 그때 조이스틱 방향
  pressLeft: number;
  aimX: number;
  aimY: number;
  // 상대: 움직이기 시작까지 남은 시간, 가려는 곳, 이번 공을 치러 갈지
  aiDelay: number;
  aiTargetX: number;
  aiTargetY: number;
  aiChasing: boolean;
  // 이번 공을 어떻게 받을지 이미 정했는지 (내가 칠 때마다 다시 정한다)
  aiPlanned: boolean;
  // 0~1: 받으러 갈 때 얼마나 급했는지 (급할수록 빗나가기 쉽다)
  aiHurry: number;
  score: Score;
  // 마지막으로 튄 자리 표시 (아웃이면 빨간 고리)
  mark: { x: number; y: number; age: number; out: boolean } | null;
  time: number;
};

export function createPlayer(x: number, y: number): Player {
  return { x, y, swing: 0, run: 0 };
}

// 새 경기: 첫 서브는 나부터
export function createTennisWorld(config: MatchConfig): TennisWorld {
  const world: TennisWorld = {
    config,
    phase: 'serve',
    phaseTime: 0,
    me: createPlayer(COURT.centerX, COURT.bottom + 14),
    ai: createPlayer(COURT.centerX, COURT.top - 14),
    ball: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, lastHitter: 'me', bounces: 0, serve: false, serveBoxLeft: false, dead: true, visible: false },
    server: 'me',
    toss: -1,
    serveTry: 0,
    faultPending: false,
    aiServeOffset: 0,
    pressLeft: 0,
    aimX: 0,
    aimY: 0,
    aiDelay: 0,
    aiTargetX: COURT.centerX,
    aiTargetY: COURT.top - 10,
    aiChasing: false,
    aiPlanned: false,
    aiHurry: 0,
    score: { mePoints: 0, aiPoints: 0, meGames: 0, aiGames: 0, meSets: 0, aiSets: 0, pointNumber: 0, meTotal: 0, aiTotal: 0 },
    mark: null,
    time: 0,
  };
  setupServe(world, []);
  return world;
}

export const WORLD_HEIGHT = TENNIS_WORLD_SIZE.height;
