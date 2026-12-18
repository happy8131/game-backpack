import type { Particle } from '../action/particles';
import type { Ring } from '../action/rings';
import type { Item } from './items';
import { MAX_HEARTS, MIN_POWER, PLAYER_START, type BossKind, type BulletTier, type EnemyKind } from './physics';
import type { SkyShooterConfig, SkyShooterStage } from './stages';
import { createMinionSpawns, createSpawns, type EnemyPath, type Spawn } from './waves';

// 비행기 슈팅 한 판의 상태 (게임 반복이 UI 스레드에서 매 프레임 바꾼다). 좌표는 모두 가운데 기준.

// 준비(누르면 시작) / 비행 중 / 보스 격파 / 하트를 다 잃음
export type SkyShooterPhase = 'ready' | 'running' | 'cleared' | 'failed';

// 적의 행동 단계: 이동 / 멈춤(포대기·방패기·중간 보스) / 조준(돌진기·저격기) / 돌진 / 퇴장
export type EnemyState = 'move' | 'hold' | 'aim' | 'charge' | 'leave';

export type Enemy = {
  kind: EnemyKind;
  path: EnemyPath;
  x: number;
  y: number;
  // 나아가는 방향 (0 = 아래쪽)과 좌우 기준 (1 = 오른쪽으로 돎, -1 = 왼쪽으로 돎)
  heading: number;
  dir: number;
  // 앞으로 더 돌아야 하는 각도 (곡선 진입·한 바퀴 돌기)
  turnLeft: number;
  hp: number;
  // 나온 뒤 흐른 시간
  age: number;
  // 다음 발사까지 남은 시간
  fireTimer: number;
  // 맞아서 하얗게 번쩍이는 남은 시간
  flash: number;
  state: EnemyState;
  // 지금 단계에 들어온 뒤 흐른 시간
  stateTime: number;
  // 멈추거나 조준을 시작하는 높이, 한 바퀴 도는 높이
  holdY: number;
  // 조준한 곳 (저격기 조준선)
  aimX: number;
  aimY: number;
  shots: number;
  // 방패기 방패 남은 체력 (다른 적은 0)
  shieldHp: number;
};

// 보스 부품: 위치(가운데), 남은 체력, 맞아서 번쩍이는 시간, 크기, 부쉈을 때 보너스,
// linked면 부품을 맞힐 때 보스 체력도 함께 준다 (분열형 조각)
export type BossPart = {
  x: number;
  y: number;
  hp: number;
  flash: number;
  width: number;
  height: number;
  bonus: number;
  linked: boolean;
};

export type Boss = {
  kind: BossKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  age: number;
  fireTimer: number;
  flash: number;
  // 공격 순서 (번갈아 쏘는 패턴에 사용)
  shotCount: number;
  // 아직 내려오는 중이면 true (맞지 않고 쏘지 않음)
  entering: boolean;
  // 공격 단계 (1부터). 체력이 줄면 올라가며 공격 방식이 바뀐다
  stage: number;
  // 연사(같은 방향으로 여러 발)와 나선 사격
  burstLeft: number;
  burstTimer: number;
  streamTimer: number;
  // 레이저형: 남은 레이저 시간(0이면 꺼짐)과 2단계에서 내 비행기를 겨누는 쪽 줄(-1 왼쪽, 1 오른쪽)
  laserTimer: number;
  laserSide: number;
  // 따로 맞는 부품 (모함형 포대, 분열형 조각). 없으면 빈 배열
  parts: BossPart[];
  // 모함형: 다음 발진까지 남은 시간, 격납고 문이 열려 있는 시간
  launchTimer: number;
  hangarOpen: number;
  // 모함형 보호막: 총알을 막아 밝게 번쩍이는 남은 시간, 안내를 다시 띄우기까지 막힌 총알 수
  shieldFlash: number;
  blockedHits: number;
};

// tier: 적 총알 등급 (없으면 잡몹 총알, physics.ts BULLET_TIER). 내 총알은 쓰지 않는다
export type Bullet = { x: number; y: number; vx: number; vy: number; tier?: BulletTier };

export type SkyShooterWorld = {
  phase: SkyShooterPhase;
  config: SkyShooterConfig;
  spawns: Spawn[];
  // 다음에 나올 적의 순서
  nextSpawn: number;
  // 보스전 부하 등장 목록과 다음 순서, 보스가 자리를 잡은 뒤 흐른 시간
  minionSpawns: Spawn[];
  nextMinion: number;
  bossTime: number;
  // 비행을 시작한 뒤 흐른 시간 (적 등장 시각 기준)
  playTime: number;
  player: { x: number; y: number };
  fireTimer: number;
  shotCount: number;
  // 총구 불꽃 남은 시간
  muzzle: number;
  playerBullets: Bullet[];
  enemyBullets: Bullet[];
  enemies: Enemy[];
  boss: Boss | null;
  // 보스 경고 남은 시간 (0보다 크면 경고 중)
  bossWarning: number;
  hearts: number;
  hits: number;
  // 공격 단계 (1~3): 파워업을 먹으면 오르고 맞으면 내려간다
  power: number;
  // 떨어진 아이템(파워업·하트), 하트를 이번 판에 이미 떨어뜨렸는지, 파워업이 마지막으로 나온 뒤 잡은 적 수
  items: Item[];
  heartDropped: boolean;
  // 맞은 뒤 하트가 떨어질 수 있게 되기까지 남은 시간
  heartCooldown: number;
  killsSincePower: number;
  // 필살기 게이지 (0 ~ SPECIAL_MAX, 가득 차면 쓸 수 있음), 화면이 하얗게 번쩍이는 남은 시간,
  // 쓴 뒤 무적 보호막이 남은 시간
  special: number;
  specialFlash: number;
  specialGuard: number;
  // 점수와 화면에 마지막으로 알린 점수 (바뀌면 score 사건을 보낸다)
  score: number;
  reportedScore: number;
  invincible: number;
  shake: number;
  // 판이 시작된 뒤 흐른 시간 (배경 흐름, 깜빡임 등)
  time: number;
  particles: Particle[];
  rings: Ring[];
};

// 사건: 효과음·진동·화면 상태를 JS 쪽에서 처리한다
export type SkyShooterEvent =
  | { type: 'start' }
  | { type: 'shoot' }
  | { type: 'kill' }
  | { type: 'eliteDown' }
  | { type: 'bossWarning' }
  | { type: 'bossRage' }
  | { type: 'laserCharge' }
  | { type: 'laserFire' }
  // 보스 부품이 부서짐 (모함형 포대, 분열형 조각)
  | { type: 'bossPartDown' }
  // 모함형 안내 ("포대를 먼저 부수세요"): 자리를 잡을 때, 보호막을 계속 쏠 때
  | { type: 'carrierHint' }
  | { type: 'hit'; hearts: number; power: number }
  // 아이템 먹기: 파워업(오른 단계, 이미 3단계면 보너스), 하트
  | { type: 'powerUp'; power: number }
  | { type: 'heal'; hearts: number }
  // 필살기 게이지가 다 참 / 필살기 사용
  | { type: 'specialReady' }
  | { type: 'special' }
  | { type: 'score'; score: number }
  | { type: 'clear'; hits: number; score: number }
  | { type: 'fail' };

// power, hearts: 시작 공격 단계와 하트. 스테이지를 깨고 이어서 시작하면 그때 값을 그대로 가져온다
// (2026-12-18 결정: 하트는 스테이지가 바뀌어도 다시 채우지 않고 드롭으로만 채운다)
// special: 시작 필살기 게이지. 깨고 이어 가면 그대로, 격추된 뒤 다시 도전하면 가득 (2026-12-18 결정)
export function createSkyShooterWorld(
  stage: SkyShooterStage,
  power = MIN_POWER,
  hearts = MAX_HEARTS,
  special = 0
): SkyShooterWorld {
  return {
    phase: 'ready',
    config: stage.config,
    spawns: createSpawns(stage),
    nextSpawn: 0,
    minionSpawns: createMinionSpawns(stage),
    nextMinion: 0,
    bossTime: 0,
    playTime: 0,
    player: { ...PLAYER_START },
    fireTimer: 0,
    shotCount: 0,
    muzzle: 0,
    playerBullets: [],
    enemyBullets: [],
    enemies: [],
    boss: null,
    bossWarning: 0,
    hearts,
    hits: 0,
    power,
    items: [],
    heartDropped: false,
    heartCooldown: 0,
    killsSincePower: 0,
    special,
    specialFlash: 0,
    specialGuard: 0,
    score: 0,
    reportedScore: 0,
    invincible: 0,
    shake: 0,
    time: 0,
    particles: [],
    rings: [],
  };
}
