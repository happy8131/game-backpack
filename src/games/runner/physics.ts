import type { Size } from '../action/viewport';

// 러너 세계 크기와 움직임 값 (단위: 게임 세계 단위, 초)

// 2026-12-21 가로 화면 (사용자 결정): 360×480 세로 → 780×360 가로 (요즘 휴대폰 가로 비율 약 2.17:1).
// 같은 날 "너무 멀리서 보는 느낌, 더 가깝게": 586×270 (주인공이 화면 높이의 약 19%, 비슷한 장르 게임 비율)
export const RUNNER_WORLD_SIZE: Size = { width: 586, height: 270 };

// 땅 윗면 높이 (발이 닿는 곳)
// 가로 화면: 땅 아래 띠(80)에 조작 버튼을 겹쳐 놓는다 (2026-12-21 사용자 요청 "조작키는 땅 밑쪽에")
export const GROUND_Y = 215;

// 사람: 시작할 때 화면 가로 위치와 몸 크기 (2026-12-19부터 직접 앞뒤로 걷는다)
export const PLAYER_X = 90;
export const PLAYER_SIZE = { width: 30, height: 42 };

// 중력과 점프 세기. 점프 최고 높이 ≈ 129 (2단 점프와 숙이기는 2026-12-19 러너 개편 2에서 뺌)
export const GRAVITY = 2600;
export const JUMP_SPEED = 820;

// 러너 개편 2 (2026-12-19, SPEC "러너 개편 2 기획"):
// - ◀ ▶로 걷는다. 앞으로는 코스 속도, 뒤로는 그 BACK_RATIO배
export const WALK_BACK_RATIO = 0.7;
// - 화면은 앞으로만 따라간다: 몸 왼쪽 끝이 화면 CAMERA_PUSH_X를 넘으면 화면이 밀려 간다. 뒤로는 화면 왼쪽 끝까지만
export const CAMERA_PUSH_X = 225;
export const SCREEN_LEFT_MARGIN = 4;
// - 한 대 맞으면 쓰러진다: 목숨(MAX_HEARTS)을 하나 잃고 DOWN_SECONDS 뒤 가장 가까운 중간 지점에서 다시, 잠깐 무적
export const DOWN_SECONDS = 1.3;
export const RESPAWN_INVINCIBLE_SECONDS = 1.5;
// - 중간 지점 깃발: 코스를 3파트로 나누는 위치 (코스 길이 비율)
export const CHECKPOINT_RATIOS = [1 / 3, 2 / 3] as const;
// - 에너지 막대: 가득 차 있다가 ENERGY_SECONDS 동안 다 닳는다. 간식을 먹으면 그만큼(초) 채워진다. 바닥나면 쓰러진다
export const ENERGY_SECONDS = 32;
// 1초에 닳는 양 (2026-12-20 사용자 의견 "너무 느리게 줄어든다": 1 → 1.6, 가득에서 바닥까지 20초).
// 닳는 빠르기 (1초에 몇 초어치): 2026-12-20 1.6 → 2.0 ("가끔 촉박해야 한다", 가득에서 바닥까지 16초. 간식을 다 먹어도 여유 4~16초)
export const ENERGY_DRAIN = 2;
// 물풍선 던지기 (2026-12-19 사용자 결정: 처음부터 늘 던질 수 있다, balloons.ts): 가로·위 속도, 중력, 크기,
// 화면에 동시에 최대 개수, 다시 던지기까지 시간, 부수면 받는 점수
// 2026-12-20 사용자 의견 "너무 높이 던진다": 땅에서는 가슴 높이로 거의 곧게 날아가다 떨어지고,
// 점프 중에는 예전 포물선 그대로 (BALLOON_AIR_*, 같은 날 "점프해서 던지는 것만 전으로")
// 같은 날 "둘 다 조금 더 짧게": 땅 460→380(떨어지는 힘 500→600), 점프 중 430/260→340/180
export const BALLOON_SPEED_X = 380;
export const BALLOON_SPEED_Y = 60;
export const BALLOON_GRAVITY = 600;
// 던지는 높이(발에서 위로): 서서는 몸 키의 0.65, 자전거를 타면 상체가 높아서 더 위 (2026-12-20)
export const THROW_HEIGHT = 27;
export const BIKE_THROW_HEIGHT = 40;
export const BALLOON_AIR_SPEED_X = 340;
export const BALLOON_AIR_SPEED_Y = 180;
export const BALLOON_AIR_GRAVITY = 900;
export const BALLOON_RADIUS = 7;
export const BALLOON_MAX = 2;
export const THROW_COOLDOWN_SECONDS = 0.32;
export const SMASH_POINTS = 100;
// 부딪힘 (2026-12-20 사용자 결정 "장애물 부딪치면 시간 게이지가 확 닳고 몹에 부딪치면 죽는다"):
// 장애물(통·바위·가시·상자 등)에 부딪히면 쓰러지지 않고 에너지가 OBSTACLE_ENERGY_COST초 닳고 STUMBLE_SECONDS초 휘청(걷기 STUMBLE_SLOW배).
// 몹(MOB_KINDS, 18-5c 적 포함)에 닿으면 쓰러진다
export const OBSTACLE_ENERGY_COST = 8;
export const STUMBLE_SECONDS = 0.6;
export const STUMBLE_SLOW = 0.5;
export const MOB_KINDS = ['birdHigh'] as const;

// 선물 상자와 아이템 (2026-12-19 18-5b, gift-boxes.ts): 상자 크기, 코스 안 상자 자리(길이 비율),
// 깨면 아이템이 튀어 오르는 속도(2026-12-23 420 → 340: 덜 높이 튀어 지나치지 않게)·떨어지는 중력·크기
export const GIFT_BOX_SIZE = 30;
export const GIFT_BOX_RATIOS = [0.14, 0.47, 0.8] as const;
export const ITEM_POP_SPEED = 340;
export const ITEM_GRAVITY = 1500;
// 몸이나 자전거로 상자를 깨면 뒤로 살짝 밀린다 (2026-12-23 사용자 요청: 자전거로 깨면 아이템을 지나쳐 버려서).
// GIFT_PUSH_SECONDS초 동안 처음 GIFT_PUSH_SPEED로 밀리다 점점 멈춘다 (약 16만큼, 35·22·18은 많이 밀려 줄임), 번개 운동화는 안 밀린다
export const GIFT_PUSH_SECONDS = 0.24;
export const GIFT_PUSH_SPEED = 133;
export const ITEM_SIZE = 28;
// 전기자전거: 앞으로만 간다. 그냥 두면 BIKE_CRUISE배, ▶ 누르면 BIKE_FAST배, ◀ 누르면 BIKE_SLOW배로 앞으로.
// 탄 채 맞으면 쓰러지는 대신 자전거만 날아가고 BIKE_LOST_INVINCIBLE초 무적. 날아가는 자전거 회전 빠르기
export const BIKE_CRUISE = 1.2;
export const BIKE_FAST = 1.55;
export const BIKE_SLOW = 0.75;
export const BIKE_LOST_INVINCIBLE = 1.2;
export const BIKE_SPIN_SPEED = 9;

// 번개 운동화(무적): SHOES_SECONDS초 동안 ◀ ▶로 조종하며(안 누르면 멈춤, 2026-12-20 사용자 결정) 코스 속도의 SHOES_SPEED배로 빠르게.
// 닿는 장애물을 부수고(+SMASH_POINTS), 끝나기 SHOES_WARN_SECONDS초 전부터 깜빡인다.
// 선물 상자 아이템은 앞에서부터 GIFT_BOX_ITEMS 순서
export const SHOES_SECONDS = 8;
export const SHOES_SPEED = 1.3;
// 보통 걷기 빠르기: 코스 속도의 WALK_RATIO배 (2026-12-20 "노멀은 조금 줄여야지": 1 → 0.85)
export const WALK_RATIO = 0.85;
export const SHOES_WARN_SECONDS = 2;
// 운동화가 끝난 뒤 잠깐 무적(깜빡임) 시간 (2026-12-20 사용자 요청: 끝나자마자 몹·장애물에 당하지 않게)
export const SHOES_AFTER_INVINCIBLE = 2;
// 번개 운동화 (2026-12-23 사용자 요청, 2배는 커서 1.75배로): 신으면 몸이 SHOES_SCALE배로 커진다(그림과 부딪히는 몸 같이). 커지고 작아지는 데 SHOES_GROW_SECONDS초.
// 자전거를 타다 신으면 자전거에서 내리고, 신은 채 자전거를 먹으면 BIKE_TO_POINTS점이 된다
export const SHOES_SCALE = 1.75;
export const SHOES_GROW_SECONDS = 0.25;
export const BIKE_TO_POINTS = 500;
export const GIFT_BOX_ITEMS = ['bike', 'shoes', 'bike'] as const;

// 간식은 듬성듬성 (2026-12-19 사용자 의견): 남긴 간식끼리 최소 이 시간(초) × 코스 속도만큼 떨어진다.
// 간식이 적어진 만큼 하나에 채우는 에너지를 늘렸다
export const TREAT_SPACING_SECONDS = 1.3;
// 4스테이지부터 과일(체리·딸기)을 몇 개 더 놓는다 (2026-12-20 사용자 요청, 에너지 닳는 빠르기는 그대로)
export const EXTRA_FRUIT_FROM = 4;
export const EXTRA_FRUIT_COUNT = 4;
export const TREAT_ENERGY = { candy: 5, cherry: 7, berry: 9 } as const;

// 누름 구분: 손가락을 댄 뒤 이 시간 안에 이만큼 아래로 밀면 숙이기, 아니면(떼거나 시간이 지나면) 점프

// 땅·구름 끝에서 걸어 나간 뒤에도 잠깐은 땅처럼 한 번 점프를 할 수 있는 시간
export const COYOTE_SECONDS = 0.08;
// 이만큼 땅 아래로 떨어지면 구덩이·물에 빠진 것 (바로 실패)
export const FALL_DEPTH = 24;

// 스프링 발판: 밟으면 이 속도로 튀어 오른다.
// 2026-12-21 사용자 요청 "너무 높다": 1180(높이 약 268, 0.9초) → 950(높이 약 174 = 보통 점프의 1.35배, 0.73초)
export const SPRING_SPEED = 950;
// 스프링으로 튀어 올라 다시 땅에 닿기까지 시간 (2 × 속도 / 중력)
export const SPRING_FLIGHT_SECONDS = (2 * SPRING_SPEED) / GRAVITY;

// 물고기: 물속에서 이 중력으로 튀어 올랐다 떨어진다
export const FISH_GRAVITY = 1800;

// 구름 (2026-12-17 추가): 두께(그리기), 위아래로 움직이는 구름의 높이 폭·빠르기, 무너지는 구름이 떨어지는 중력
export const CLOUD_THICKNESS = 22;
export const CLOUD_SWAY = 22;
export const CLOUD_SWAY_SPEED = 2.6;
export const CLOUD_FALL_GRAVITY = 1400;
// 좌우로 움직이는 발판 (2026-12-20 18-5d): 움직이는 폭과 빠르기. 서 있으면 발판과 함께 움직인다
export const CLOUD_SLIDE = 26;
export const CLOUD_SLIDE_SPEED = 2.2;
// 타면 가라앉는 하마 (18-5d): 물 위로 나온 높이, 서 있는 동안 가라앉는 빠르기, 내리면 떠오르는 빠르기,
// 이만큼 가라앉으면 물속으로 들어가 더는 못 밟는다 (그 위에 있으면 물에 빠짐)
// 2026-12-23 하마 크기 줄임 20 → 17 (그림도 이 높이에 맞춰 작아짐)
export const HIPPO_ABOVE_WATER = 17;
export const HIPPO_SINK_SPEED = 30;
export const HIPPO_RISE_SPEED = 45;
export const HIPPO_SINK_MAX = 40;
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
export const CAMERA_LOOKAHEAD = 320;
// 가로 화면: 앞쪽 낮은 땅도 조작 버튼(아래 80) 위에 오게
export const CAMERA_BOTTOM_MARGIN = 55;
export const CAMERA_TOP_MARGIN = 95;
// 가깝게 본 화면(2026-12-21): 높은 구름 위에 서면 발이 화면 위에서 이만큼은 내려오게 화면을 올린다 (위 막대에 가리지 않게)
export const CAMERA_PLAYER_TOP = 90;

// 동전 반지름(판정 포함)
export const COIN_RADIUS = 9;

// 목숨 수 (화면에는 하트로 보인다)와 무적 시간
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
