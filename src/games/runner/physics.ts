import type { Size } from '../action/viewport';

// 러너 세계 크기와 움직임 값 (단위: 게임 세계 단위, 초)

export const RUNNER_WORLD_SIZE: Size = { width: 360, height: 480 };

// 땅 윗면 높이 (발이 닿는 곳)
export const GROUND_Y = 400;

// 달리는 사람: 화면에서 고정된 가로 위치와 몸 크기
export const PLAYER_X = 70;
export const PLAYER_SIZE = { width: 30, height: 42 };

// 중력과 점프 세기. 첫 점프 최고 높이 ≈ 129, 꼭대기에서 2단 점프하면 ≈ 223
export const GRAVITY = 2600;
export const JUMP_SPEED = 820;
export const DOUBLE_JUMP_SPEED = 700;

// 하트와 부딪힌 뒤 잠깐 무적인 시간
export const MAX_HEARTS = 3;
export const INVINCIBLE_SECONDS = 1.2;
// 부딪혔을 때 화면이 흔들리는 시간
export const SHAKE_SECONDS = 0.28;

// 장애물 크기: 상자(한 번 점프), 넓은 상자(타이밍), 높은 기둥(2단 점프 필요)
export const OBSTACLE_SIZES = {
  crate: { width: 34, height: 38 },
  wide: { width: 88, height: 34 },
  tall: { width: 28, height: 138 },
} as const;

export type ObstacleKind = keyof typeof OBSTACLE_SIZES;

// 판정을 그림보다 이만큼 작게 한다 (스치기만 해서 부딪힌 것처럼 느껴지지 않게)
export const HIT_INSET = 4;
