import type { Particle } from '../action/particles';
import type { Coin } from './coins';
import { createControlState, type RunnerControlState } from './controls';
import { createCourse, type Obstacle } from './course';
import type { GroundPiece } from './ground';
import { GROUND_Y, MAX_HEARTS } from './physics';
import type { RunnerStage, RunnerTheme } from './stages';
import type { Cloud, Water } from './terrain';

// 러너 한 판의 상태 (게임 반복이 UI 스레드에서 매 프레임 바꾼다)

// 준비(누르면 시작) / 달리는 중 / 결승선 통과 / 하트를 다 잃음
export type RunnerPhase = 'ready' | 'running' | 'cleared' | 'failed';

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
  // 누르기·밀기 해석 상태
  control: RunnerControlState;
  // 지금까지 달린 거리
  distance: number;
  player: {
    // 발 위치 (세계 좌표, 시작 땅이 GROUND_Y)
    y: number;
    // 세로 속도 (위로 갈 때 음수)
    vy: number;
    // 이번 점프에서 쓴 점프 수 (0: 땅, 1: 한 번, 2: 2단 점프까지)
    jumpsUsed: number;
    // 숙이기 남은 시간, 공중에서 밀어서 땅에 닿으면 숙일 차례인지
    slideTime: number;
    slideQueued: boolean;
    // 땅·구름 위에 서 있는지, 서 있는 구름 번호(-1: 땅), 끝에서 걸어 나간 뒤 남은 점프 여유 시간
    grounded: boolean;
    cloud: number;
    coyote: number;
    // 구덩이·물에 빠짐 (아래로 계속 떨어진다)
    fallen: boolean;
  };
  hearts: number;
  hits: number;
  // 부딪힌 뒤 남은 무적 시간 (깜빡임)
  invincible: number;
  // 화면 흔들림 남은 시간
  shake: number;
  // 판이 시작된 뒤 흐른 시간 (준비 중 숨쉬기 움직임 등)
  time: number;
  particles: Particle[];
};

// 사건: 효과음·진동·화면 상태를 JS 쪽에서 처리한다
export type RunnerEvent =
  | { type: 'start' }
  | { type: 'jump' }
  | { type: 'doubleJump' }
  | { type: 'slide' }
  | { type: 'spring' }
  | { type: 'coin'; score: number }
  | { type: 'hit'; hearts: number; score: number }
  | { type: 'clear'; hits: number; score: number; coins: number }
  // pit·water: 구덩이·물에 빠져 바로 실패, hearts: 하트를 다 잃음
  | { type: 'fail'; reason: 'pit' | 'water' | 'hearts' };

export function createRunnerWorld(stage: RunnerStage): RunnerWorld {
  const course = createCourse(stage);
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
    control: createControlState(),
    distance: 0,
    player: { y: GROUND_Y, vy: 0, jumpsUsed: 0, slideTime: 0, slideQueued: false, grounded: true, cloud: -1, coyote: 0, fallen: false },
    hearts: MAX_HEARTS,
    hits: 0,
    invincible: 0,
    shake: 0,
    time: 0,
    particles: [],
  };
}
