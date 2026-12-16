import type { Obstacle } from './course';
import { MOVING_START_MARGIN, PLAYER_SIZE, PLAYER_X, RUNNER_WORLD_SIZE } from './physics';

// 달리는 사람과 장애물이 만나는 곳 (코스 위 "몸 가운데" 위치).
// 서 있는 장애물은 장애물 가운데, 다가오는 장애물(통·새)은 화면 끝에서 움직이기 시작하므로 그보다 앞당겨진다.
// 코스를 짤 때는 만나는 곳을 먼저 정하고(meeting 좌표) 장애물을 놓을 자리로 바꾼다

// 장애물이 움직이기 시작하는 순간의 달린 거리 = 장애물 x - 이 값
const START_OFFSET = RUNNER_WORLD_SIZE.width + MOVING_START_MARGIN - PLAYER_X;
const HALF_BODY = PLAYER_SIZE.width / 2;

export function meetingCenter(obstacle: Obstacle, speed: number): number {
  const center = obstacle.x + obstacle.width / 2;
  if (obstacle.speed === 0) return center;
  const ratio = obstacle.speed / speed;
  const distance = (center - HALF_BODY + ratio * (obstacle.x - START_OFFSET)) / (1 + ratio);
  return distance + HALF_BODY;
}

// meetingCenter의 반대: 만나는 곳이 meet이 되도록 장애물 왼쪽 끝 x를 구한다
export function courseXForMeeting(meet: number, width: number, movingSpeed: number, speed: number): number {
  if (movingSpeed === 0) return meet - width / 2;
  const ratio = movingSpeed / speed;
  return ((meet - HALF_BODY) * (1 + ratio) + HALF_BODY - width / 2 + ratio * START_OFFSET) / (1 + ratio);
}
