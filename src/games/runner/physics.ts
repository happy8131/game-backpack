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

// 숙이기 (2026-12-17 추가): 아래로 밀면 이 시간 동안 몸이 낮아진다. 공중에서 밀면 이 속도로 빠르게 떨어진 뒤 숙인다
export const SLIDE_SECONDS = 0.6;
export const SLIDE_HEIGHT = 22;
export const FAST_FALL_SPEED = 1300;

// 누름 구분: 손가락을 댄 뒤 이 시간 안에 이만큼 아래로 밀면 숙이기, 아니면(떼거나 시간이 지나면) 점프
export const TAP_WINDOW_SECONDS = 0.07;
export const SWIPE_DOWN_DISTANCE = 22;

// 땅·구름 끝에서 걸어 나간 뒤에도 잠깐은 땅처럼 한 번 점프를 할 수 있는 시간
export const COYOTE_SECONDS = 0.08;
// 이만큼 땅 아래로 떨어지면 구덩이·물에 빠진 것 (바로 실패)
export const FALL_DEPTH = 24;

// 스프링 발판: 밟으면 이 속도로 튀어 오른다 (약 0.9초 동안 높이 떠 있음, 공중에서 2단 점프 가능)
export const SPRING_SPEED = 1180;
// 스프링으로 튀어 올라 다시 땅에 닿기까지 시간 (2 × 속도 / 중력)
export const SPRING_FLIGHT_SECONDS = (2 * SPRING_SPEED) / GRAVITY;

// 물고기: 물속에서 이 중력으로 튀어 올랐다 떨어진다
export const FISH_GRAVITY = 1800;

// 구름 (2026-12-17 추가): 두께(그리기), 위아래로 움직이는 구름의 높이 폭·빠르기, 무너지는 구름이 떨어지는 중력
export const CLOUD_THICKNESS = 22;
export const CLOUD_SWAY = 22;
export const CLOUD_SWAY_SPEED = 2.6;
export const CLOUD_FALL_GRAVITY = 1400;
// 무너지는 구름: 밟은 뒤 흔들리기 시작해 이 시간 뒤 떨어진다는 표시용 흔들림 세기
export const CLOUD_SHAKE = 2.5;

// 높낮이 지형 (2026-12-17 추가: 계단·오르막·내리막·돌기둥, ground.ts)
// - 앞에 이보다 높은 턱이 있으면 벽에 부딪힌 것 (비탈은 이보다 완만해서 걸리지 않음), 이보다 높은 벽은 넘어가지 않고 떨어진다
export const STEP_TOLERANCE = 10;
export const LIFT_MAX = 240;
// - 턱에 부딪히면 하트 1개를 잃고 이 속도로 턱 위로 튀어 오른다
export const WALL_HOP_SPEED = 320;
// - 서 있다가 땅이 한 프레임에 이보다 많이 낮아지면 걸어 나가 떨어진 것, 이만큼까지는 땅 속으로 들어가도 위로 올려 세운다
export const WALK_OFF_DROP = 12;
export const SNAP_DISTANCE = 16;
// - 비탈 속도: 기울기(높이/길이) × 이 값만큼 오르막은 느리게, 내리막은 빠르게 (0.75~1.25배)
export const SLOPE_SPEED_EFFECT = 0.5;
export const SLOPE_SPEED_LIMIT = { min: 0.75, max: 1.25 };
// - 땅 높이 범위 (코스가 너무 멀리 오르내리지 않게)
export const LEVEL_RANGE = { min: GROUND_Y - 320, max: GROUND_Y + 220 };

// 화면 위아래 따라가기 (2026-12-17 추가): 발밑 땅을 GROUND_Y 높이에 두고, 앞쪽(LOOKAHEAD)의 낮은 땅·높은 땅이
// 화면 안(아래 여백, 위 여백)에 들어오게 한다. 초당 FOLLOW 비율로 부드럽게 따라간다
export const CAMERA_FOLLOW = 4;
export const CAMERA_LOOKAHEAD = 260;
export const CAMERA_BOTTOM_MARGIN = 40;
export const CAMERA_TOP_MARGIN = 120;

// 동전 반지름(판정 포함)
export const COIN_RADIUS = 9;

// 하트와 부딪힌 뒤 잠깐 무적인 시간
export const MAX_HEARTS = 3;
export const INVINCIBLE_SECONDS = 1.2;
// 부딪혔을 때 화면이 흔들리는 시간
export const SHAKE_SECONDS = 0.28;

// 장애물 크기
// - 땅 위: 상자(한 번 점프), 넓은 상자(타이밍), 높은 기둥(2단 점프), 굴러오는 통(일찍 도착), 가시 바닥(멀리 뛰기, 긴 것은 2단 점프)
// - 땅이 끊긴 곳: 구덩이(빠지면 바로 실패, 넓은 것은 2단 점프)
// - 공중: 높게 나는 새(서 있으면 지나감, 뛰면 걸림), 낮게 나는 새(숙이거나 뛰어서 피함), 가로대(숙여야만 지나감)
export const OBSTACLE_SIZES = {
  crate: { width: 34, height: 38 },
  wide: { width: 88, height: 34 },
  tall: { width: 28, height: 138 },
  barrel: { width: 32, height: 32 },
  spikes: { width: 120, height: 16 },
  longSpikes: { width: 200, height: 16 },
  pit: { width: 80, height: 0 },
  bigPit: { width: 150, height: 0 },
  birdHigh: { width: 34, height: 22 },
  birdLow: { width: 34, height: 22 },
  bar: { width: 44, height: 270 },
  // 스프링 발판 (밟으면 높이 튀어 오름, 부딪히지 않음), 물에서 튀어 오르는 물고기
  spring: { width: 30, height: 12 },
  fish: { width: 30, height: 26 },
  // 굴러오는 돌덩이 (오르막 위에서 굴러 내려온다, 통보다 크고 빠름)
  boulder: { width: 50, height: 50 },
} as const;

export type ObstacleKind = keyof typeof OBSTACLE_SIZES;

// 길이가 달리는 속도에 맞춰 정해지는 장애물 (속도 × seconds + extra): 넓은 상자, 한 번 점프로 넘는 가시 바닥,
// 2단 점프가 꼭 필요한 긴 가시 바닥과 넓은 구덩이 (한 번 점프는 약 0.63초, 2단 점프는 약 1초 떠 있음)
export const SPEED_WIDTHS: Partial<Record<ObstacleKind, { seconds: number; extra: number }>> = {
  // 넓은 상자: 느린 코스에서 너무 빡빡하지 않게 (뛰는 타이밍 여유가 어느 속도에서나 비슷하도록)
  wide: { seconds: 0.16, extra: 18 },
  spikes: { seconds: 0.3, extra: 20 },
  longSpikes: { seconds: 0.62, extra: 40 },
  bigPit: { seconds: 0.66, extra: 30 },
};

// 공중 장애물의 아래쪽 끝 높이: 높게 나는 새는 서 있는 머리(땅 위 42) 위로, 낮게 나는 새와 가로대는 숙인 머리(22)와 선 머리 사이
export const BIRD_HIGH_BOTTOM = GROUND_Y - 86;
export const BIRD_LOW_BOTTOM = GROUND_Y - 30;
export const BAR_BOTTOM = GROUND_Y - 30;

// 공중에서 튀어 오르는 장애물은 땅에 놓지 않는다 (물고기는 obstacles.ts·fish 동작이 높이를 정함)
// 움직이는 장애물: 화면 오른쪽 끝 가까이 오면 이 속도로 달리는 사람 쪽으로 다가온다 (코스 위 속도)
export const MOVING_SPEED: Partial<Record<ObstacleKind, number>> = { barrel: 140, boulder: 190, birdHigh: 70, birdLow: 70 };
// 땅을 따라 굴러가는 장애물 (높낮이를 따라 올라가고 내려간다)
export const ROLLING_KINDS: readonly ObstacleKind[] = ['barrel', 'boulder'];
// 화면 오른쪽 끝에서 이만큼 더 오른쪽에 오면 움직이기 시작한다
export const MOVING_START_MARGIN = 30;
// 구덩이: 몸 가운데가 구덩이 양 끝에서 이만큼 안쪽에 있을 때 빠진다.
// 빠지면 하트와 관계없이 바로 실패 (2026-12-17 결정)
export const PIT_EDGE = 6;

// 판정을 그림보다 이만큼 작게 한다 (스치기만 해서 부딪힌 것처럼 느껴지지 않게)
export const HIT_INSET = 4;
