import type { StageDefinition } from '../stages';
import { createCourse, type Obstacle } from './course';
import { GROUND_Y, MAX_HEARTS } from './physics';
import type { RunnerConfig } from './stages';

// 러너 한 판의 상태 (게임 반복이 UI 스레드에서 매 프레임 바꾼다)

// 준비(누르면 시작) / 달리는 중 / 결승선 통과 / 하트를 다 잃음
export type RunnerPhase = 'ready' | 'running' | 'cleared' | 'failed';

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  // 남은 시간(초)과 처음 시간 (흐려지는 정도 계산)
  life: number;
  maxLife: number;
  size: number;
  color: string;
  // true면 중력을 받는다 (흙먼지·색종이)
  gravity: boolean;
};

export type RunnerWorld = {
  phase: RunnerPhase;
  speed: number;
  courseLength: number;
  obstacles: Obstacle[];
  // 지금까지 달린 거리
  distance: number;
  player: {
    // 발 위치 (땅이면 GROUND_Y)
    y: number;
    // 세로 속도 (위로 갈 때 음수)
    vy: number;
    // 이번 점프에서 쓴 점프 수 (0: 땅, 1: 한 번, 2: 2단 점프까지)
    jumpsUsed: number;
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
  | { type: 'hit'; hearts: number }
  | { type: 'clear'; hits: number }
  | { type: 'fail' };

export function createRunnerWorld(stage: StageDefinition<RunnerConfig>): RunnerWorld {
  const course = createCourse(stage);
  return {
    phase: 'ready',
    speed: stage.config.speed,
    courseLength: course.length,
    obstacles: course.obstacles,
    distance: 0,
    player: { y: GROUND_Y, vy: 0, jumpsUsed: 0 },
    hearts: MAX_HEARTS,
    hits: 0,
    invincible: 0,
    shake: 0,
    time: 0,
    particles: [],
  };
}
