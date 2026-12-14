import { createSeededRandom, hashSeed } from '../seeded-random';
import type { StageDefinition } from '../stages';
import { OBSTACLE_SIZES, type ObstacleKind } from './physics';
import type { RunnerConfig } from './stages';

// 코스 만들기: 스테이지 설정으로 장애물 배치를 정한다 (같은 스테이지는 늘 같은 배치)

export type Obstacle = {
  kind: ObstacleKind;
  // 코스 시작점에서 장애물 왼쪽 끝까지 거리
  x: number;
  width: number;
  height: number;
  // 이미 부딪힌 장애물 (같은 장애물에 두 번 다치지 않게)
  hit: boolean;
};

export type Course = {
  // 결승선까지 거리
  length: number;
  obstacles: Obstacle[];
};

// 시작하고 처음 장애물이 나올 때까지, 마지막 장애물 뒤 결승선까지 비워 두는 시간(초)
const START_CLEAR_SECONDS = 2;
const FINISH_CLEAR_SECONDS = 1.2;
// 2단 점프는 공중에 오래 있어서 높은 기둥 뒤에는 간격을 더 준다(초)
const AFTER_TALL_EXTRA_SECONDS = 0.45;

export function createCourse(stage: StageDefinition<RunnerConfig>): Course {
  const { speed, seconds, kinds, gap } = stage.config;
  const random = createSeededRandom(hashSeed(stage.id));
  const length = speed * seconds;
  const lastObstacleX = length - speed * FINISH_CLEAR_SECONDS;

  const obstacles: Obstacle[] = [];
  let x = speed * START_CLEAR_SECONDS;
  while (x < lastObstacleX) {
    const kind = kinds[Math.floor(random() * kinds.length)];
    const size = OBSTACLE_SIZES[kind];
    obstacles.push({ kind, x, width: size.width, height: size.height, hit: false });
    const gapSeconds = gap.min + random() * (gap.max - gap.min) + (kind === 'tall' ? AFTER_TALL_EXTRA_SECONDS : 0);
    x += size.width + speed * gapSeconds;
  }
  return { length, obstacles };
}
