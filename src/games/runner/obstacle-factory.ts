import type { Obstacle } from './course';
import { obstacleTop } from './obstacles';
import { MOVING_SPEED, OBSTACLE_SIZES, SPEED_WIDTHS, type ObstacleKind } from './physics';

// 장애물 하나 만들기. 가시 바닥과 넓은 구덩이는 달리는 속도에 맞춰 길이를 정한다
export function makeObstacle(kind: ObstacleKind, x: number, speed: number): Obstacle {
  const size = OBSTACLE_SIZES[kind];
  const speedWidth = SPEED_WIDTHS[kind];
  return {
    kind,
    x,
    y: obstacleTop(kind, size.height),
    width: speedWidth ? Math.round(speed * speedWidth.seconds + speedWidth.extra) : size.width,
    height: size.height,
    speed: MOVING_SPEED[kind] ?? 0,
    moving: false,
    hit: false,
    highCoins: false,
    trigger: 0,
    launch: 0,
    vy: 0,
  };
}
