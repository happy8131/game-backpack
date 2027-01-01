import { carryRadius } from './carry-specs';
import type { Particle } from '../action/particles';
import { ENEMY_SPECS, type EnemyKind } from './enemy-specs';
import { TRAIL_LENGTH, type HeroKind } from './heroes';
import type {
  BalloonKind,
  BonusRoomPlacement,
  BoxPlacement,
  ClimbPlacement,
  DoorLook,
  GroundPiece,
  PropPlacement,
  JungleLevel,
  LevelTheme,
  MinePlacement,
  PlatformPiece,
  RoofPiece,
  SceneMood,
  StatueKind,
} from './level';
import { LOG_FLOAT, PLAYER_HEIGHT, PLAYER_WIDTH, ROLL_HEIGHT, START_LIVES, WATER_SURFACE } from './physics';
import { RIDE_HEIGHT, RIDE_WIDTH, type RideKind } from './ride-specs';
import { groundTopAt } from './terrain';

// 정글 모험 세계 상태 (UI 스레드에서 매 프레임 바뀜)

export type JunglePhase = 'ready' | 'running' | 'down' | 'cleared' | 'failed';
export type DownReason = 'hit' | 'pit';
// 보통 / 대포 안 / 대포로 날아가는 중 / 덩굴에 매달림 (19-3b)
// 비밀의 방에서 절벽을 뚫고 날아 나오기 (room-blast.ts). wait = 터지기까지 남은 시간
export type JungleBlast = { x: number; y: number; vx: number; vy: number; wait: number; flying: boolean };

export type PlayerMode = 'normal' | 'cannon' | 'launched' | 'vine' | 'climb';

export type JunglePlayer = {
  // 몸 왼쪽 위가 아니라 발 가운데 기준: x = 가운데, y = 발바닥
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  // 땅을 벗어난 뒤 흐른 시간 (점프 받아 주기)
  airTime: number;
  // 점프로 올라가는 중인지 (손을 떼면 줄이기 위해)
  rising: boolean;
  // 구르기 남은 시간, 쉬는 시간
  rollTime: number;
  rollCooldown: number;
  // 구르다 뛰어 생긴 앞으로 가는 빠르기 (공중에서 걷기보다 빠르게)
  momentum: number;
  // 들고 있는 코코넛 번호 (-1이면 없음)
  carrying: number;
  // 걷기 그림 흔들림용 누적 거리
  walkCycle: number;
  // 날다람쥐 활강 중인지 (그림)
  gliding: boolean;
  mode: PlayerMode;
  // 들어간 대포 번호와 들어간 뒤 흐른 시간, 쏜 뒤 곧게 날 남은 시간
  cannon: number;
  cannonTime: number;
  launchTime: number;
  // 막 나온 대포 (잠깐 다시 안 들어감)
  lastCannon: number;
  lastCannonTime: number;
  // 매달린 덩굴 번호와 잡은 자리(매달린 곳부터 길이), 막 놓은 덩굴
  vine: number;
  vineLength: number;
  lastVine: number;
  lastVineTime: number;
  // 매달린 기둥·줄 번호, 막 놓은 것, 오르내린 거리 (climbs.ts)
  climb: number;
  lastClimb: number;
  lastClimbTime: number;
  climbCycle: number;
  // 멧돼지 돌진 남은 시간
  chargeTime: number;
  // 공작새 날갯짓 그림 남은 시간
  flapTime: number;
  // 던지는 동작을 보여 줄 남은 시간 (그림)
  throwTime: number;
};

export type JungleEnemy = {
  kind: EnemyKind;
  x: number;
  // 땅 적: 발 높이. 말벌: 가운데 높이
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  minX: number;
  maxX: number;
  axis: 'vertical' | 'horizontal';
  alive: boolean;
  // 땅을 따라 걷는지 (비탈에서 높이를 맞춘다. 발판 위에 놓인 적은 아님)
  grounded: boolean;
  // 쓰러진 뒤 흐른 시간 (날아가며 사라지는 모습)
  defeatTime: number;
  // 멧돼지에 들이받혀 빙글빙글 날아가는 중
  rammed: boolean;
  // 19-3c2: 특별 동작 남은 시간 (박쥐 덮치기, 천산갑 몸 말기). 0이면 보통
  action: number;
  // 개구리 점프·말벌 흔들림 시계
  timer: number;
  // 종유석에 매달린 박쥐: 덮친 뒤 제자리로 돌아온다. reach = 이번에 내려갈 깊이
  roost: boolean;
  reach: number;
  // 올라서 있는 바위섬의 floats 번호 (-1이면 땅)
  float: number;
  // 말벌 여왕이 부른 졸개 (다시 시작하면 없어진다, 19-3c4)
  minion?: boolean;
};

export type CoconutState = 'idle' | 'held' | 'thrown' | 'broken';

// 들고 던지는 것: 코코넛, 또는 🐾 짝 상자 (2026-12-25 사용자 요청: 짝 상자는 들어 던져 깨야 짝이 나온다)
// 나무통이 기본, 쇠통은 ironBarrels 코스만. 나무통은 던지면 처음 닿는 곳에서 깨지고 쇠통만 굴러간다
export type CarryKind = 'iron' | 'wood' | 'partner';

export type JungleCoconut = {
  kind: CarryKind;
  x: number;
  // 가운데 높이
  y: number;
  vx: number;
  vy: number;
  state: CoconutState;
  kills: number;
  spin: number;
  homeX: number;
  homeY: number;
};

// value: 과일 몇 개로 세는지 (보통 1, 큰 송이 10)
export type JungleFruit = { x: number; y: number; value: number; taken: boolean };

export type JungleBalloon = { kind: BalloonKind; x: number; y: number; taken: boolean };

// 상자: 아래 가운데 기준
export type JungleBox = { kind: BoxPlacement['kind']; x: number; y: number; broken: boolean };

// 탈 것 동물: 상자 안 / 서 있음 / 타는 중 / 맞아서 달아나는 중 / 대포 앞에서 떠나는 중 / 없어짐
export type AnimalState = 'boxed' | 'standing' | 'ridden' | 'fleeing' | 'leaving' | 'gone';
export type JungleAnimal = {
  kind: RideKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  state: AnimalState;
  onGround: boolean;
  // 달아나는 남은 시간
  fleeTime: number;
  homeX: number;
  homeY: number;
  walkCycle: number;
};

export type JungleCannon = {
  kind: 'auto' | 'rotate';
  x: number;
  y: number;
  // 지금 바라보는 방향 (라디안, 0 = 오른쪽)
  angle: number;
  // 도는 빠르기 (라디안/초, 자동 대포는 0)
  speed: number;
  look: 'bamboo' | 'barrel';
  // 쏘면 가는 비밀의 방 (-1 = 없음)과 나와서 서는 자리
  room: number;
  returnX: number;
  returnY: number;
  // 들어갈 때마다 차례로 쏘는 방향 (비어 있으면 늘 angle)과 지금 몇 번째
  shots: number[];
  shot: number;
  // 쏜 지 지난 시간 (통이 뒤로 밀리는 동작)
  fired: number;
};

// 대포통 연기 (cannon-smoke.ts)
export type CannonPuff = { kind: 'shot' | 'trail'; x: number; y: number; angle: number; time: number };

// 매달려 오르내리는 기둥·줄, 비밀의 방 문, 금빛 조각상, 먹은 자리 반짝이 (2026-12-31)
export type JungleClimb = { kind: ClimbPlacement['kind']; x: number; top: number; bottom: number; homeX: number; toX: number; speed: number };
export type JungleDoor = { x: number; y: number; room: number; look: DoorLook };
export type JungleStatue = { kind: StatueKind; x: number; y: number; taken: boolean };
// 부딪힌 자리의 별 (impacts.ts). big이면 들이받기
export type JungleImpact = { x: number; y: number; vx: number; time: number; big: boolean; wall: 'none' | 'smoke' | 'iron' | 'wood' };
export type JunglePickup = { x: number; y: number; time: number };

// 고무 타이어 (tires.ts): y는 바닥, time = 밟힌 뒤 흐른 시간(그림), late = 밟은 뒤 늦게 눌러도 높이 뛰는 남은 시간
// isle = 움직이는 바위섬에 얹힘: 처음 밟으면 moving이 켜져 to까지 간다
export type JungleTire = { x: number; y: number; time: number; late: number; isle: boolean; moving: boolean; to: number; speed: number };

// 매달린 GO/STOP 통 (go-stop.ts): time = 친 뒤 흐른 시간 (출렁이는 그림)
export type JungleSwitch = { x: number; y: number; touching: boolean; time: number };

export type JungleVine = { x: number; y: number; length: number; phase: number };

// 깨지는 벽 (19-3c1): piece는 level.ground 안 땅 조각 번호 (부수면 그 조각을 치운다)
// cliff = 절벽 옆면 벽(땅 조각이 없어 piece -1), openTime = 부순 뒤 굴이 들어갈 수 있게 될 때까지 남은 시간
// 열린 문·부서진 벽의 땅 조각을 치워 두는 자리
export const GATE_AWAY_X = -100000;

export type JungleWall = { x: number; width: number; top: number; height: number; bonus: number; gate: boolean; broken: boolean; piece: number; cliff: boolean; openTime: number; enter: boolean; shut: number };

// 싸움터 종유석: 매달림 → 금 감 → 떨어짐 → 부서진 조각 → 다시 매달림
export type JungleStalactite = { x: number; y: number; vy: number; state: 'hang' | 'crack' | 'fall' | 'rubble'; time: number };
export type JungleLetter = { x: number; y: number; taken: boolean };
// 굴러가는 바위 (y는 바닥 높이)
// 물 위 발판 (19-3c3): 통나무(흘러감) / 물기둥(오르내림). top은 윗면 높이, solid가 거짓이면 밟을 수 없다(물속)
// 떠다니는 바위섬의 밟는 폭
const ISLE_WIDTH = 66;

export type JungleFloat = {
  // isle = 떠다니는 바위섬: 가운데(from, peak)에서 to·rise만큼 오가고 speed는 1초에 도는 각도
  kind: 'log' | 'spout' | 'isle';
  rise?: number;
  x: number;
  top: number;
  width: number;
  solid: boolean;
  from: number;
  to: number;
  speed: number;
  peak: number;
  phase: number;
};
// 악어거북이 일으키는 물결 (땅을 따라 미끄러짐, 뛰어넘는다)
export type JungleWave = { x: number; vx: number; y: number; life: number };
export type JungleBoulder = { x: number; y: number; vx: number; vy: number; state: 'idle' | 'rolling' | 'gone'; trigger: number; homeX: number; homeY: number; angle: number };
// 가시 덩굴 공 (19-3c4): path는 from ↔ to를 오가고(t 0~1, dir), roll은 active일 때 굴러 내려오고 아니면 timer 뒤 다시 생긴다
export type JungleThorn = {
  kind: 'path' | 'roll';
  x: number;
  y: number;
  vx: number;
  vy: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  speed: number;
  t: number;
  dir: 1 | -1;
  active: boolean;
  timer: number;
  interval: number;
  angle: number;
};
// 굴러오는 큰 눈덩이 (y는 바닥 높이, r은 반지름)
export type JungleSnowball = { x: number; y: number; r: number; vx: number; vy: number; state: 'idle' | 'rolling' | 'gone'; trigger: number; homeX: number; homeY: number; angle: number };
// 앵무새가 뱉은 씨앗
export type JungleSeed = { x: number; y: number; vx: number; vy: number; life: number };

// 보스 큰 두더지 대장 (19-3c1): 땅속으로 다가옴 → 튀어나옴 → 돌진 → 멈춰 깔깔 웃음(이때만 밟힘) → 다시 땅속
// 19-3c2 큰 박쥐 왕: 매달려 기다림 → 날기 ↔ 덮치기. 코코넛에 맞으면 떨어져 어지러움(이때만 밟힘)
// 19-3c3 큰 악어거북: 걷기 → 물기(목을 뒤로 당겼다 앞으로 콱) → 머리가 땅에 박혀 꼼짝 못 함(이때만 머리를 밟힘)
export type BossState = 'skid' | 'wait' | 'burrow' | 'emerge' | 'charge' | 'laugh' | 'hurt' | 'defeated' | 'fly' | 'swoop' | 'fall' | 'stunned' | 'walk' | 'bite' | 'stuck';
// 19-3c4 말벌 여왕: 날기(8자) ↔ 덮치기. 코코넛에 맞으면 움찔(hurt)한 뒤 졸개를 부른다
export type JungleBoss = {
  kind: 'mole' | 'bat' | 'turtle' | 'queen';
  x: number;
  // 발 높이
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  state: BossState;
  time: number;
  hp: number;
  maxHp: number;
  // 덮치기 시작 자리·가장 낮게 지나갈 자리·끝 자리 (박쥐 왕)
  fromX: number;
  fromY: number;
  crossX: number;
  targetX: number;
  // 코코넛을 다시 놓을 때까지 남은 시간 (박쥐 왕 싸움터)
  supply: number;
  // 이번에 돌진한 횟수, 쓰러진 뒤 구르는 왕관 (두더지 대장)
  dashes: number;
  crownX: number;
  crownY: number;
  crownVx: number;
  crownVy: number;
  minX: number;
  maxX: number;
  groundY: number;
};

// 맞아서 화면 밖으로 도망가는 주인공 (그림만)
export type JungleFleer = { kind: HeroKind; x: number; y: number; vx: number; vy: number; facing: 1 | -1; time: number };

export type JungleEvent =
  | { type: 'start' }
  | { type: 'jump' }
  // 공작새 날갯짓
  | { type: 'flap' }
  | { type: 'roll' }
  | { type: 'grab'; kind: CarryKind }
  | { type: 'throw' }
  | { type: 'fruit'; score: number }
  | { type: 'defeat'; score: number }
  // 멧돼지로 들이받아 잡음
  | { type: 'ram'; score: number }
  // 던진 통이 깨짐 (쇠통인지 나무통인지)
  | { type: 'coconutBreak'; iron: boolean }
  | { type: 'checkpoint' }
  // 앞 주인공·짝·탄 것이 바뀌었을 때 (화면 버튼 모양)
  | { type: 'team'; hero: HeroKind; hasPartner: boolean; ride: RideKind | null }
  | { type: 'swap' }
  | { type: 'swapHit' }
  | { type: 'partnerJoin' }
  | { type: 'boxBreak' }
  | { type: 'mount' }
  | { type: 'rideLost' }
  | { type: 'charge' }
  // 탄 멧돼지·캥거루가 달리며 한 번 뛸 때마다 (발소리)
  | { type: 'gallop' }
  | { type: 'hop' }
  | { type: 'bounce' }
  | { type: 'cannonEnter' }
  | { type: 'cannonFire' }
  | { type: 'vineGrab' }
  | { type: 'vineJump' }
  | { type: 'lifeUp'; lives: number }
  | { type: 'letter'; index: number }
  | { type: 'statue'; count: number }
  | { type: 'wallBreak' }
  | { type: 'bonusEnter' }
  | { type: 'bonusExit' }
  | { type: 'spit' }
  | { type: 'bossAppear' }
  | { type: 'bossHit'; hp: number }
  // 두더지 대장이 웃음 (밟을 때), 박쥐 왕이 통에 맞아 떨어짐
  | { type: 'bossLaugh' }
  | { type: 'bossStun' }
  // 두더지 대장 돌진 시작, 말벌 여왕이 덮치기 시작
  | { type: 'bossDash' }
  | { type: 'queenSwoop' }
  // 대장이 벽을 들이받음, 종유석이 떨어져 부서짐
  | { type: 'bossSlam' }
  | { type: 'rockFall' }
  | { type: 'bossDefeat' }
  | { type: 'boulderRoll' }
  | { type: 'boulderBreak' }
  | { type: 'fireflyJoin' }
  | { type: 'fireflyLost' }
  | { type: 'batSwoop' }
  // 가까이 있는 개구리가 뛰어오름, 말벌이 흔들리며 날아듦 (멀리 있으면 안 낸다)
  | { type: 'frogHop' }
  | { type: 'waspBuzz' }
  // 뱀이 움츠리며 쉭, 가까이 있는 도마뱀이 폴짝, 타이어를 밟음 (high면 점프를 눌러 높이)
  | { type: 'snakeHiss' }
  | { type: 'lizardHop' }
  | { type: 'tire'; high: boolean }
  | { type: 'pangolinCurl' }
  // GO/STOP 통을 침, 깨기 전 째깍, 다시 GO
  | { type: 'stopHit' }
  | { type: 'stopTick' }
  | { type: 'goAgain' }
  | { type: 'spoutLaunch' }
  | { type: 'turtleBite' }
  | { type: 'bossWave' }
  | { type: 'snowballRoll' }
  | { type: 'snowballBreak' }
  | { type: 'queenCall' }
  | { type: 'down'; reason: DownReason; lives: number; score: number }
  | { type: 'respawn' }
  | { type: 'fail'; reason: DownReason }
  | { type: 'clear'; score: number; fruits: number; hits: number };

export type JungleWorld = {
  phase: JunglePhase;
  level: {
    length: number;
    finish: number;
    checkpoints: readonly number[];
    pace: number;
    // 깨지는 벽을 붙인 세계 전용 복사본 (벽을 부수면 그 조각을 치운다)
    ground: GroundPiece[];
    platforms: readonly PlatformPiece[];
    bonusRooms: readonly BonusRoomPlacement[];
    lookBacks: readonly { from: number; to: number; y: number; shift: number }[];
    theme: LevelTheme;
    dark: boolean;
    cart: boolean;
    scene: SceneMood | null;
    nightFrom: number;
    props: readonly PropPlacement[];
    ceiling: number;
    roofs: readonly RoofPiece[];
    frontPillars: readonly number[];
    mine: MinePlacement | null;
    // 비탈이 있는 코스인지
    sloped: boolean;
  };
  player: JunglePlayer;
  // 앞에서 조종하는 주인공과 따라오는 짝 (없으면 null)
  hero: HeroKind;
  partner: HeroKind | null;
  // 짝이 따라올 지난 자리 (오래된 것부터)
  trail: { x: number; y: number; facing: 1 | -1 }[];
  fleers: JungleFleer[];
  // 타고 있는 동물 번호 (-1이면 안 탐)
  ride: number;
  animals: JungleAnimal[];
  boxes: JungleBox[];
  cannons: JungleCannon[];
  vines: JungleVine[];
  tires: JungleTire[];
  // 점프를 누른 뒤 타이어에 닿을 때까지 기억해 두는 남은 시간
  tirePress: number;
  enemies: JungleEnemy[];
  // GO/STOP 통과 STOP이 남은 시간 (0이면 GO)
  switches: JungleSwitch[];
  stopTime: number;
  coconuts: JungleCoconut[];
  fruits: JungleFruit[];
  balloons: JungleBalloon[];
  letters: JungleLetter[];
  lettersTaken: number;
  walls: JungleWall[];
  stalactites: JungleStalactite[];
  // 보너스 방 안이면 방 번호 (-1이면 밖), 남은 시간, 들어온 벽 번호
  bonusRoom: number;
  // 방을 드나들 때 화면이 어두워졌다 밝아짐 (room-change.ts). fadeRoom = 갈 방 (-1 = 밖)
  fade: 'none' | 'out' | 'in';
  fadeTime: number;
  fadeRoom: number;
  // 출구로 나가는 중이면 절벽을 뚫고 날아갈 방 번호 (-1 = 들어간 자리로)
  fadeBlast: number;
  // 뚫고 나온 절벽 자리와 날아가는 중인지 (굴은 그대로 남는다)
  blast: JungleBlast | null;
  cannonPuffs: CannonPuff[];
  trailTime: number;
  bonusTime: number;
  // 방에서 나와 돌아갈 자리
  bonusReturnX: number;
  bonusReturnY: number;
  bonusUsed: boolean[];
  climbs: JungleClimb[];
  doors: JungleDoor[];
  statues: JungleStatue[];
  statuesTaken: number;
  // 모은 조각상 칸을 보여 줄 남은 시간
  statueShow: number;
  pickups: JunglePickup[];
  impacts: JungleImpact[];
  // 들이받는 동작이 남은 시간, 멈칫하는 남은 시간
  buttTime: number;
  hitStop: number;
  seeds: JungleSeed[];
  boss: JungleBoss | null;
  boulders: JungleBoulder[];
  // 올라탄 바위 번호 (-1이면 안 탐)
  boulderRide: number;
  // 반딧불 친구가 따라오는지
  firefly: boolean;
  floats: JungleFloat[];
  // 올라탄 물 위 발판 번호 (-1이면 안 탐)
  floatRide: number;
  waves: JungleWave[];
  thorns: JungleThorn[];
  snowballs: JungleSnowball[];
  particles: Particle[];
  // 남은 목숨 (0이 되면 게임 오버)
  lives: number;
  // 과일로 받은 목숨 수 (FRUITS_PER_LIFE마다 하나)
  fruitLives: number;
  score: number;
  hits: number;
  fruitsTaken: number;
  checkpointX: number;
  // 쓰러진 뒤 다시 시작까지 남은 시간, 마지막 쓰러진 이유
  downTime: number;
  downReason: DownReason;
  invincible: number;
  // 날다람쥐가 투구 쓴 적을 밟고 튕긴 직후 봐주는 시간 (깜빡이지 않음)
  grace: number;
  cameraX: number;
  // 위로 올라간 만큼 음수
  cameraY: number;
  // 다음 프레임에 화면을 바로 옮긴다 (비밀의 방에서 나올 때)
  snapCamera: boolean;
  time: number;
  shake: number;
  clearTime: number;
};

function createPlayer(level: JungleLevel['ground'], x: number): JunglePlayer {
  return {
    x,
    y: groundTopAt(level, x) ?? 215,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    airTime: 0,
    rising: false,
    rollTime: 0,
    rollCooldown: 0,
    momentum: 0,
    carrying: -1,
    walkCycle: 0,
    gliding: false,
    mode: 'normal',
    cannon: -1,
    cannonTime: 0,
    launchTime: 0,
    lastCannon: -1,
    lastCannonTime: 0,
    vine: -1,
    vineLength: 0,
    lastVine: -1,
    lastVineTime: 0,
    climb: -1,
    lastClimb: -1,
    lastClimbTime: 0,
    climbCycle: 0,
    chargeTime: 0,
    flapTime: 0,
    throwTime: 0,
  };
}

// 보스 체력: 큰 두더지 대장 5, 큰 박쥐 왕 3, 큰 악어거북 3, 말벌 여왕 5 (코코넛으로만)
export const BOSS_HP = { mole: 5, bat: 3, turtle: 3, queen: 5 } as const;
// 말벌 여왕이 8자로 나는 가운데 높이
export const QUEEN_FLY_Y = 74;
// 박쥐 왕이 매달려 있는 천장 높이
export const BAT_BOSS_CEILING = 48;

// 보스 처음 상태 (다시 시작할 때도 이걸로 되돌린다): 두더지는 싸움터 오른쪽 땅속, 박쥐 왕은 가운데 천장에 매달려 기다린다
export function createBoss(kind: JungleBoss['kind'], minX: number, maxX: number, groundY: number): JungleBoss {
  'worklet';
  const hp = BOSS_HP[kind];
  const x = kind === 'bat' || kind === 'queen' ? (minX + maxX) / 2 : kind === 'turtle' ? maxX - 80 : maxX - 40;
  const y = kind === 'bat' ? BAT_BOSS_CEILING : kind === 'queen' ? QUEEN_FLY_Y - 40 : groundY;
  return { kind, x, y, vx: 0, vy: 0, facing: -1, state: 'wait', time: 0, hp, maxHp: hp, fromX: x, fromY: y, crossX: x, targetX: x, supply: 0, dashes: 0, crownX: x, crownY: y, crownVx: 0, crownVy: 0, minX, maxX, groundY };
}

// 놓인 땅 조각 끝까지 걷게 한다 (오가는 범위를 따로 안 적었을 때)
function pieceRange(ground: readonly GroundPiece[], x: number): { min: number; max: number } {
  const piece = ground.find((item) => x >= item.x && x <= item.x + item.width);
  return piece ? { min: piece.x + 4, max: piece.x + piece.width - 4 } : { min: x, max: x };
}

const DEG = Math.PI / 180;

// 비탈과 높이가 맞닿은 이웃을 표시한다 (둘 중 하나라도 비탈일 때만)
function markJoins(ground: GroundPiece[]): void {
  for (const left of ground) {
    for (const right of ground) {
      if (left === right || (left.end === undefined && right.end === undefined)) continue;
      if (Math.abs(left.x + left.width - right.x) > 0.5 || Math.abs((left.end ?? left.top) - right.top) > 0.5) continue;
      left.joinR = true;
      right.joinL = true;
    }
  }
}

export function createJungleWorld(level: JungleLevel): JungleWorld {
  const enemies = level.enemies.map((placement): JungleEnemy => {
    const spec = ENEMY_SPECS[placement.kind];
    const range = pieceRange(level.ground, placement.x);
    const y = placement.y ?? groundTopAt(level.ground, placement.x) ?? 215;
    return {
      kind: placement.kind,
      x: placement.x,
      y,
      baseX: placement.x,
      baseY: y,
      vx: spec.speed > 0 ? -spec.speed : 0,
      vy: 0,
      minX: placement.minX ?? range.min,
      maxX: placement.maxX ?? range.max,
      axis: placement.axis ?? 'vertical',
      alive: true,
      grounded: placement.y === undefined,
      defeatTime: 0,
      rammed: false,
      action: 0,
      // 개구리끼리 같이 뛰지 않게 시작 시계를 어긋나게
      timer: (placement.x % 97) / 97,
      roost: placement.roost ?? false,
      reach: 0,
      float: placement.isle === undefined ? -1 : (level.logs ?? []).length + (level.spouts ?? []).length + placement.isle,
    };
  });
  // 나무통과 쇠통은 크기가 같다
  const throwRadius = carryRadius('wood');
  const coconuts = level.coconuts.map((item): JungleCoconut => {
    const top = item.y ?? groundTopAt(level.ground, item.x) ?? 215;
    const y = top - throwRadius;
    return { kind: level.ironBarrels ? 'iron' : 'wood', x: item.x, y, vx: 0, vy: 0, state: 'idle', kills: 0, spin: 0, homeX: item.x, homeY: y };
  });
  // 짝 상자는 코코넛처럼 들고 던진다 (깨지면 짝이 나온다)
  for (const item of level.boxes) {
    if (item.kind !== 'partner') continue;
    const top = item.y ?? groundTopAt(level.ground, item.x) ?? 215;
    coconuts.push({ kind: 'partner', x: item.x, y: top - 9, vx: 0, vy: 0, state: 'idle', kills: 0, spin: 0, homeX: item.x, homeY: top - 9 });
  }
  // 동물 상자 (밟아서 깬다)
  const boxes = level.boxes.filter((item) => item.kind !== 'partner').map(
    (item): JungleBox => ({ kind: item.kind, x: item.x, y: item.y ?? groundTopAt(level.ground, item.x) ?? 215, broken: false })
  );
  // 동물 상자마다 그 안의 동물 하나
  const animals: JungleAnimal[] = [];
  for (const box of boxes) {
    if (box.kind === 'partner' || box.kind === 'firefly') continue;
    animals.push({
      kind: box.kind,
      x: box.x,
      y: box.y,
      vx: 0,
      vy: 0,
      facing: 1,
      state: 'boxed',
      onGround: true,
      fleeTime: 0,
      homeX: box.x,
      homeY: box.y,
      walkCycle: 0,
    });
  }
  // 깨지는 벽은 땅 조각으로 붙여 넣는다 (서고·막히고·부술 수 있게)
  const ground: GroundPiece[] = level.ground.map((piece) => ({ x: piece.x, width: piece.width, top: piece.top, ice: piece.ice ?? false, end: piece.end }));
  markJoins(ground);
  const walls: JungleWall[] = (level.walls ?? []).map((item, index) => {
    const width = item.width ?? 30;
    const cliff = item.cliff ?? false;
    const base = groundTopAt(level.ground, cliff ? item.x - 2 : item.x + width / 2) ?? 215;
    const top = base - item.height;
    if (cliff) {
      return { x: item.x, width, top, height: item.height, bonus: item.bonus ?? -1, gate: false, broken: false, piece: -1, cliff, openTime: 0, enter: false, shut: 0 };
    }
    // 들어가는 문은 열린 채로 시작한다 (땅 조각을 코스 밖에 둔다)
    const enter = item.enter ?? false;
    ground.push({ x: enter ? GATE_AWAY_X : item.x, width, top, wall: index });
    return { x: item.x, width, top, height: item.height, bonus: item.bonus ?? -1, gate: item.gate ?? false, broken: enter, piece: ground.length - 1, cliff, openTime: 0, enter, shut: enter ? 0 : 1 };
  });
  const player = createPlayer(level.ground, level.start);
  return {
    phase: 'ready',
    level: {
      length: level.length,
      finish: level.finish,
      checkpoints: level.checkpoints,
      pace: level.pace ?? 1,
      ground,
      platforms: level.platforms,
      bonusRooms: level.bonusRooms ?? [],
      lookBacks: level.lookBacks ?? [],
      theme: level.theme ?? 'jungle',
      dark: level.dark ?? false,
      cart: level.cart ?? false,
      scene: level.scene ?? null,
      nightFrom: level.nightFrom ?? Number.MAX_VALUE,
      props: level.props ?? [],
      ceiling: level.ceiling ?? 0,
      roofs: level.roofs ?? [],
      frontPillars: level.frontPillars ?? [],
      mine: level.mine ?? null,
      sloped: level.ground.some((piece) => piece.end !== undefined),
    },
    player,
    // 곰 혼자 시작한다. 🐾 짝 상자를 깨야 날다람쥐가 합류한다 (2026-12-25 사용자 결정)
    hero: 'bear',
    partner: null,
    trail: Array.from({ length: TRAIL_LENGTH }, () => ({ x: player.x - 20, y: player.y, facing: 1 as const })),
    fleers: [],
    ride: -1,
    animals,
    boxes,
    cannons: level.cannons.map(
      (item): JungleCannon => ({
        kind: item.kind,
        x: item.x,
        y: item.y,
        angle: item.angle * DEG,
        speed: item.kind === 'rotate' ? item.speed * DEG : 0,
        look: (item.kind === 'auto' && item.look) || 'bamboo',
        room: item.kind === 'auto' ? item.room ?? -1 : -1,
        returnX: item.kind === 'auto' ? item.returnX ?? item.x : item.x,
        returnY: item.kind === 'auto' ? item.returnY ?? 215 : 215,
        shots: item.kind === 'auto' ? (item.shots ?? []).map((angle) => angle * DEG) : [],
        shot: 0,
        fired: 9,
      })
    ),
    vines: level.vines.map((item): JungleVine => ({ x: item.x, y: item.y, length: item.length, phase: item.phase ?? 0 })),
    tires: (level.tires ?? []).map((item): JungleTire => ({ x: item.x, y: item.y ?? groundTopAt(level.ground, item.x) ?? 215, time: 9, late: 0, isle: item.isle !== undefined, moving: false, to: item.isle?.to ?? item.x, speed: item.isle?.speed ?? 0 })),
    tirePress: 0,
    enemies,
    switches: (level.mine?.switches ?? []).map((item) => ({ x: item.x, y: item.y, touching: false, time: 9 })),
    stopTime: 0,
    coconuts,
    fruits: level.fruits.map((fruit) => ({ x: fruit.x, y: fruit.y, value: fruit.value ?? 1, taken: false })),
    balloons: level.balloons.map((item) => ({ kind: item.kind, x: item.x, y: item.y, taken: false })),
    letters: (level.letters ?? []).map((item) => ({ x: item.x, y: item.y, taken: false })),
    lettersTaken: 0,
    walls,
    stalactites: (level.stalactites ?? []).map((x) => ({ x, y: 42, vy: 0, state: 'hang', time: 0 })),
    bonusRoom: -1,
    fade: 'none',
    fadeTime: 0,
    fadeRoom: -1,
    fadeBlast: -1,
    blast: null,
    cannonPuffs: [],
    trailTime: 0,
    bonusTime: 0,
    bonusReturnX: 0,
    bonusReturnY: 215,
    bonusUsed: (level.bonusRooms ?? []).map(() => false),
    climbs: (level.climbs ?? []).map((item) => ({
      kind: item.kind,
      x: item.x,
      top: item.top,
      bottom: item.bottom,
      homeX: item.x,
      toX: item.toX ?? item.x,
      speed: item.speed ?? 0,
    })),
    doors: (level.doors ?? []).map((item) => ({ x: item.x, y: item.y ?? groundTopAt(level.ground, item.x) ?? 215, room: item.room, look: item.look })),
    statues: (level.statues ?? []).map((item) => ({ kind: item.kind, x: item.x, y: item.y, taken: false })),
    statuesTaken: 0,
    statueShow: 0,
    pickups: [],
    impacts: [],
    buttTime: 0,
    hitStop: 0,
    seeds: [],
    boss: level.boss ? createBoss(level.boss.kind, level.boss.minX, level.boss.maxX, groundTopAt(level.ground, level.boss.maxX - 40) ?? 215) : null,
    boulders: (level.boulders ?? []).map((item) => {
      const y = groundTopAt(level.ground, item.x) ?? 215;
      return { x: item.x, y, vx: 0, vy: 0, state: 'idle' as const, trigger: item.trigger ?? Number.MAX_VALUE, homeX: item.x, homeY: y, angle: 0 };
    }),
    boulderRide: -1,
    firefly: false,
    floats: [
      ...(level.logs ?? []).map((item) => ({
        kind: 'log' as const,
        x: item.x,
        top: WATER_SURFACE - LOG_FLOAT,
        width: item.width ?? 70,
        solid: true,
        from: item.from,
        to: item.to,
        speed: item.speed,
        peak: 0,
        phase: 0,
      })),
      ...(level.spouts ?? []).map((item) => ({
        kind: 'spout' as const,
        x: item.x,
        top: WATER_SURFACE + 10,
        width: item.width ?? 40,
        solid: false,
        from: item.x,
        to: item.x,
        speed: 0,
        peak: item.top,
        phase: item.phase ?? 0,
      })),
      ...(level.isles ?? []).map((item) => ({
        kind: 'isle' as const,
        x: item.x,
        top: item.y,
        width: ISLE_WIDTH,
        solid: true,
        from: item.x,
        to: item.dx ?? 0,
        speed: (Math.PI * 2) / item.seconds,
        peak: item.y,
        rise: item.dy ?? 0,
        phase: (item.phase ?? 0) * Math.PI * 2,
      })),
    ],
    floatRide: -1,
    waves: [],
    thorns: (level.thorns ?? []).map((item): JungleThorn => {
      if (item.kind === 'path') {
        return { kind: 'path', x: item.x, y: item.y, vx: 0, vy: 0, fromX: item.x, fromY: item.y, toX: item.toX, toY: item.toY, speed: item.speed, t: 0, dir: 1, active: true, timer: 0, interval: 0, angle: 0 };
      }
      const top = groundTopAt(level.ground, item.x) ?? 215;
      return { kind: 'roll', x: item.x, y: top, vx: 0, vy: 0, fromX: item.x, fromY: top, toX: item.x, toY: top, speed: item.speed ?? 130, t: 0, dir: -1, active: false, timer: 1, interval: item.interval, angle: 0 };
    }),
    snowballs: (level.snowballs ?? []).map((item): JungleSnowball => {
      const y = groundTopAt(level.ground, item.x) ?? 215;
      return { x: item.x, y, r: 0, vx: 0, vy: 0, state: 'idle', trigger: item.trigger, homeX: item.x, homeY: y, angle: 0 };
    }),
    particles: [],
    lives: START_LIVES,
    fruitLives: 0,
    score: 0,
    hits: 0,
    fruitsTaken: 0,
    checkpointX: level.start,
    downTime: 0,
    downReason: 'hit',
    invincible: 0,
    grace: 0,
    cameraX: 0,
    cameraY: 0,
    snapCamera: false,
    time: 0,
    shake: 0,
    clearTime: 0,
  };
}

// 몸 폭의 절반 (탔으면 동물 크기)
export function bodyHalfWidth(world: JungleWorld): number {
  'worklet';
  return (world.ride >= 0 ? RIDE_WIDTH : PLAYER_WIDTH) / 2;
}

// 선 몸의 키 (탔으면 동물까지). 낮은 천장 판정에 쓴다
export function bodyHeight(world: JungleWorld): number {
  'worklet';
  return world.ride >= 0 ? RIDE_HEIGHT : PLAYER_HEIGHT;
}

// 주인공 몸 상자 (구를 때는 낮아지고, 탔으면 동물까지)
export function playerBox(world: JungleWorld): { x: number; y: number; width: number; height: number } {
  'worklet';
  const player = world.player;
  const riding = world.ride >= 0;
  const width = riding ? RIDE_WIDTH : PLAYER_WIDTH;
  const height = riding ? RIDE_HEIGHT : player.rollTime > 0 ? ROLL_HEIGHT : PLAYER_HEIGHT;
  return { x: player.x - width / 2, y: player.y - height, width, height };
}

// 앞 주인공·짝·탄 것이 바뀌었음을 화면에 알린다
export function pushTeam(world: JungleWorld, events: JungleEvent[]): void {
  'worklet';
  events.push({
    type: 'team',
    hero: world.hero,
    hasPartner: world.partner !== null,
    ride: world.ride >= 0 ? world.animals[world.ride].kind : null,
  });
}

// 다시 시작할 때 주인공을 깃발 자리에 세운다
export function placePlayer(world: JungleWorld, x: number, y?: number): void {
  'worklet';
  const player = world.player;
  player.x = x;
  player.y = y ?? groundTopAt(world.level.ground, x) ?? 215;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.onGround = true;
  player.airTime = 0;
  player.rising = false;
  player.rollTime = 0;
  player.rollCooldown = 0;
  player.momentum = 0;
  player.carrying = -1;
  player.gliding = false;
  player.mode = 'normal';
  player.cannon = -1;
  player.lastCannon = -1;
  player.vine = -1;
  player.lastVine = -1;
  player.climb = -1;
  player.lastClimb = -1;
  player.chargeTime = 0;
  player.flapTime = 0;
  player.throwTime = 0;
  for (let i = 0; i < world.trail.length; i++) {
    world.trail[i].x = x - 20;
    world.trail[i].y = player.y;
    world.trail[i].facing = 1;
  }
}
