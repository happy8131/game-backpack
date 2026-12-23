import type { Particle } from '../action/particles';
import type { Coin } from './coins';
import type { Balloon } from './balloons';
import type { GiftBox, Item } from './gift-boxes';
import type { Enemy } from './enemies';
import { placeEnemies, stageNumber } from './enemy-plan';
import type { FallingRock } from './falling-rocks';
import { createBoss, type Boss } from './boss';
import type { BossShot } from './boss-shots';
import { BOSS_STAGES, type BossKind } from './boss-specs';
import { placeFallingRocks } from './falling-rock-plan';
import { createCourse, type Course, type Obstacle } from './course';
import { groundTopAt } from './ground';
import type { GroundPiece } from './ground';
import {
  CHECKPOINT_RATIOS,
  ENERGY_SECONDS,
  GIFT_BOX_ITEMS,
  GIFT_BOX_RATIOS,
  GIFT_BOX_SIZE,
  GROUND_Y,
  MAX_HEARTS,
  PLAYER_X,
} from './physics';
import type { ScorePopup } from './score-popups';
import type { RunnerStage, RunnerTheme } from './stages';
import type { Cloud, Water } from './terrain';

// 러너 한 판의 상태 (게임 반복이 UI 스레드에서 매 프레임 바꾼다)

// 준비(누르면 시작) / 달리는 중 / 쓰러짐(잠시 뒤 중간 지점에서 다시) / 결승선 통과 / 목숨을 다 잃음
export type RunnerPhase = 'ready' | 'running' | 'down' | 'cleared' | 'failed';

export type RunnerWorld = {
  phase: RunnerPhase;
  // 지금 속도 (시작 속도에서 결승선까지 ramp만큼 빨라진다, pace.ts)
  speed: number;
  baseSpeed: number;
  ramp: number;
  theme: RunnerTheme;
  courseLength: number;
  obstacles: Obstacle[];
  // 땅 모양 (높낮이, ground.ts)
  ground: GroundPiece[];
  // 화면을 위아래로 옮긴 양(세계 좌표에서 빼서 그림)과 따라갈 기준 땅 높이 (camera.ts)
  camera: number;
  cameraBase: number;
  // 구름 구간: 물(땅이 없는 곳)과 구름
  waters: Water[];
  clouds: Cloud[];
  // 동전 (코스 순서대로), 아직 지나가지 않은 첫 동전 번호, 주운 개수
  coins: Coin[];
  nextCoin: number;
  coinsTaken: number;
  // 점수 (동전 +10, 부딪힘 -50)
  score: number;
  // 몸 왼쪽 끝의 코스 위치 (앞뒤로 걷는다)
  distance: number;
  // 화면 왼쪽 끝의 코스 위치 (앞으로만 따라간다, step.ts)
  scroll: number;
  // 걷는 방향 (-1 뒤, 0 멈춤, 1 앞)과 바라보는 쪽
  walk: number;
  facing: 1 | -1;
  // 선물 상자, 상자에서 나온 아이템, 전기자전거를 타고 있는지, 맞아서 날아가는 자전거(그림용)
  giftBoxes: GiftBox[];
  items: Item[];
  bike: boolean;
  // 번개 운동화 남은 시간(초), 0이면 안 신음
  shoes: number;
  // 장애물에 부딪혀 휘청이는 남은 시간(초)과 에너지가 마지막으로 깎인 시각
  stumble: number;
  // 몸(자전거)으로 선물 상자를 깨서 뒤로 밀려나는 남은 시간(초). 이 동안은 앞으로 못 간다
  pushBack: number;
  // 스프링 발판(스프링 물길)에서 튀어 올라 공중에 있는 동안: 앞으로는 늘 걷는 빠르기로 (자전거·운동화도). 다음 발판에 맞게
  padFlight: boolean;
  // 이번 프레임 사람의 가로 빠르기 (코스 단위/초, 뒤로 가면 음수)
  playerVx: number;
  energyHitTime: number;
  flyingBike: { x: number; y: number; vx: number; vy: number; spin: number } | null;
  // 다시 시작할 때 되돌릴 처음 상자 상태
  startGiftBoxes: GiftBox[];
  // 적 (enemies.ts)과 다시 시작할 때 되돌릴 처음 상태
  enemies: Enemy[];
  startEnemies: Enemy[];
  // 떨어지는 돌 (falling-rocks.ts)과 처음 상태
  fallingRocks: FallingRock[];
  startFallingRocks: FallingRock[];
  // 보스 스테이지면 보스(boss.ts)와 처음 상태, 보스가 던진 것, 보스 방 왼쪽 끝(코스 끝), 보스 방에 들어와 있는지
  boss: Boss | null;
  startBoss: Boss | null;
  bossShots: BossShot[];
  arenaStart: number;
  arena: boolean;
  // 날아가는 물풍선, 다시 던지기까지 남은 시간, 마지막으로 던진 때(던지기 자세용)
  balloons: Balloon[];
  throwCooldown: number;
  throwTime: number;
  // 에너지 (초 단위, 0이면 쓰러짐)
  energy: number;
  // 중간 지점 깃발 위치(코스 좌표)와 다시 시작할 위치
  checkpoints: number[];
  respawnAt: number;
  // 쓰러진 뒤 남은 시간
  downTime: number;
  // 다시 시작할 때 되돌릴 처음 장애물·구름 상태
  startObstacles: Obstacle[];
  startClouds: Cloud[];
  player: {
    // 발 위치 (세계 좌표, 시작 땅이 GROUND_Y)
    y: number;
    // 세로 속도 (위로 갈 때 음수)
    vy: number;
    // 이번 점프에서 쓴 점프 수 (0: 땅, 1: 점프함)
    jumpsUsed: number;
    // 땅·구름 위에 서 있는지, 서 있는 구름 번호(-1: 땅), 끝에서 걸어 나간 뒤 남은 점프 여유 시간
    grounded: boolean;
    cloud: number;
    coyote: number;
    // 구덩이·물에 빠짐 (아래로 계속 떨어진다)
    fallen: boolean;
  };
  // 남은 목숨 (화면에는 하트), 쓰러진 횟수
  hearts: number;
  hits: number;
  // 다시 시작한 뒤 남은 무적 시간 (깜빡임)
  invincible: number;
  // 화면 흔들림 남은 시간
  shake: number;
  // 판이 시작된 뒤 흐른 시간 (준비 중 숨쉬기 움직임 등)
  time: number;
  particles: Particle[];
  // 떠오르는 점수 (간식·몹·보스)
  popups: ScorePopup[];
};

// 사건: 효과음·진동·화면 상태를 JS 쪽에서 처리한다
export type RunnerEvent =
  | { type: 'start' }
  | { type: 'jump' }
  | { type: 'spring' }
  | { type: 'coin'; score: number }
  // 쓰러짐 (reason: 부딪힘·구덩이·물·에너지), 다시 시작, 중간 지점 통과
  | { type: 'down'; hearts: number; reason: DownReason; score: number }
  | { type: 'respawn' }
  // 물풍선 던짐, 물풍선으로 부숨
  | { type: 'throw' }
  // 선물 상자 깸, 전기자전거 탐, 맞아서 자전거를 잃음
  | { type: 'giftOpen' }
  | { type: 'bike' }
  | { type: 'bikeLost' }
  | { type: 'shoes' }
  | { type: 'stumble' }
  | { type: 'enemyHit' }
  | { type: 'bossNear' }
  | { type: 'batWarn' }
  | { type: 'bossAppear' }
  | { type: 'bossIntro'; kind: BossKind }
  | { type: 'bossFight' }
  | { type: 'bossHit' }
  | { type: 'bossDefeated'; score: number }
  | { type: 'shoesEnd' }
  | { type: 'smash'; score: number }
  | { type: 'checkpoint' }
  | { type: 'clear'; hits: number; score: number; coins: number }
  // 목숨을 다 잃음 (마지막에 쓰러진 이유)
  | { type: 'fail'; reason: DownReason };

export type DownReason = 'hit' | 'pit' | 'water' | 'energy';

// 중간 지점: 목표 위치에서 앞으로 가며 땅이 있고 장애물·구덩이·물이 없는 곳 (몸이 설 자리 앞뒤 60 여유)
// 다시 시작 지점(사람 왼쪽 끝) 앞에 비워 둘 거리
const CHECKPOINT_RUNWAY = 170;
const CHECKPOINT_BACK = 70;

function safeCheckpoint(course: Course, target: number): number {
  const clear = (x: number) => {
    const here = groundTopAt(course.ground, x);
    const ahead = groundTopAt(course.ground, x + 60);
    // 평평한 땅이어야 한다 (비탈·턱이면 상자·깃발이 떠 보임)
    if (here === null || ahead === null || Math.abs(here - ahead) > 2) return false;
    // 앞에 빈 땅이 넉넉해야 한다 (2026-12-20 버그 고침: 물·구덩이 바로 앞에서 다시 시작해 0.3초 만에 또 빠졌다)
    // 뒤쪽 땅 틈도 본다 (2026-12-21: 흙기둥 틈 바로 앞에서 다시 시작해 ◀ 한 번에 빠졌다)
    for (let dx = -CHECKPOINT_BACK; dx <= CHECKPOINT_RUNWAY; dx += 10) if (groundTopAt(course.ground, x + dx) === null) return false;
    // 뒤에도 조금 비워 둔다 (다시 시작하자마자 ◀를 눌러 바로 뒤 물에 빠지지 않게)
    if (course.waters.some((water) => x + CHECKPOINT_RUNWAY > water.x && x < water.x + water.width + CHECKPOINT_BACK)) return false;
    // 장애물(구덩이 포함)도 뒤로 CHECKPOINT_BACK만큼 비운다 (2026-12-21: 바로 뒤 구덩이에 0.4초 만에 빠졌다)
    return !course.obstacles.some((obstacle) => x + CHECKPOINT_RUNWAY > obstacle.x && x < obstacle.x + obstacle.width + CHECKPOINT_BACK);
  };
  for (let x = target; x < course.length - 200; x += 10) if (clear(x)) return x;
  return target;
}

export function createRunnerWorld(stage: RunnerStage): RunnerWorld {
  const course = createCourse(stage);
  // 선물 상자는 장애물 없는 평평한 땅에, 아이템은 GIFT_BOX_ITEMS 순서
  const boxes: GiftBox[] = GIFT_BOX_RATIOS.map((ratio, index) => {
    const x = safeCheckpoint(course, course.length * ratio);
    return { x, y: (groundTopAt(course.ground, x) ?? GROUND_Y) - GIFT_BOX_SIZE, opened: false, item: GIFT_BOX_ITEMS[index % GIFT_BOX_ITEMS.length] };
  });
  const enemies = placeEnemies(course, stage);
  const rocks = placeFallingRocks(course, stage, stageNumber(stage));
  // 보스 스테이지: 코스 끝부터 보스 방, 방 입구에 다시 시작 자리를 하나 더 둔다
  const bossKind = BOSS_STAGES[stageNumber(stage)];
  const boss = bossKind ? createBoss(bossKind, course.length) : null;
  return {
    phase: 'ready',
    speed: stage.config.speed,
    baseSpeed: stage.config.speed,
    ramp: stage.config.ramp,
    theme: stage.config.theme,
    courseLength: course.length,
    obstacles: course.obstacles,
    ground: course.ground,
    camera: 0,
    cameraBase: GROUND_Y,
    waters: course.waters,
    clouds: course.clouds,
    coins: course.coins,
    nextCoin: 0,
    coinsTaken: 0,
    score: 0,
    distance: 0,
    scroll: -PLAYER_X,
    walk: 0,
    facing: 1,
    energy: ENERGY_SECONDS,
    balloons: [],
    giftBoxes: boxes.map((box) => ({ ...box })),
    items: [],
    bike: false,
    shoes: 0,
    stumble: 0,
    pushBack: 0,
    padFlight: false,
    playerVx: 0,
    energyHitTime: -10,
    flyingBike: null,
    startGiftBoxes: boxes,
    enemies: enemies.map((enemy) => ({ ...enemy })),
    startEnemies: enemies,
    fallingRocks: rocks.map((rock) => ({ ...rock })),
    startFallingRocks: rocks,
    boss: boss ? { ...boss } : null,
    startBoss: boss,
    bossShots: [],
    arenaStart: course.length,
    arena: false,
    throwCooldown: 0,
    throwTime: -10,
    checkpoints: [
      ...CHECKPOINT_RATIOS.map((ratio) => safeCheckpoint(course, course.length * ratio)),
      ...(boss ? [course.length + PLAYER_X] : []),
    ],
    respawnAt: 0,
    downTime: 0,
    startObstacles: course.obstacles.map((obstacle) => ({ ...obstacle })),
    startClouds: course.clouds.map((cloud) => ({ ...cloud })),
    player: { y: GROUND_Y, vy: 0, jumpsUsed: 0, grounded: true, cloud: -1, coyote: 0, fallen: false },
    hearts: MAX_HEARTS,
    hits: 0,
    invincible: 0,
    shake: 0,
    time: 0,
    particles: [],
    popups: [],
  };
}
