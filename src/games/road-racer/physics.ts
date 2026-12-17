import type { Size } from '../action/viewport';

// 로드 레이서 세계 크기와 움직임 값 (단위: 게임 세계 단위, 초). 화면 y는 아래로 갈수록 커지고,
// 코스 거리(d)는 출발선에서 위쪽으로 갈수록 커진다. 내 차는 화면 아래쪽 같은 높이에 있고 도로가 아래로 흐른다

// 가로는 늘 360이고, 세로는 화면 빈 곳을 꽉 채우도록 기기 화면 비율로 정한다 (2026-12-17 사용자 요청).
// 세로가 길면 앞이 더 많이 보일 뿐 속도·판정은 같다
export const RACER_WORLD_SIZE: Size = { width: 360, height: 600 };
export const MIN_VIEW_HEIGHT = 520;
export const MAX_VIEW_HEIGHT = 900;

// 내 차는 화면 아래 끝에서 이만큼 위에 있다 (차 가운데), 차 크기
export const CAR_BOTTOM_GAP = 130;
export const CAR_WIDTH = 26;
export const CAR_HEIGHT = 42;
// 화면 양쪽 끝에서 이만큼은 떨어져 있게 한다
export const CAR_MARGIN = 6;

// 빠르기: 자동으로 최고 속도까지 가속, 길 밖이면 최고 속도가 낮아지고 빠르게 줄어든다
export const MAX_SPEED = 320;
export const ACCELERATION = 150;
export const OFFROAD_MAX_SPEED = 150;
export const OFFROAD_BRAKE = 320;
// 화면에 보여 주는 속도 (km/h) = 세계 속도 × 이 값
export const SPEED_TO_KMH = 0.6;

// 조작 (2026-12-17 사용자 결정: 비행기 슈팅처럼 끌기): 화면을 끈 만큼 차가 옆으로 움직인다.
// 손가락이 차를 가리지 않게 위치가 아니라 이동량을 쓰고, 조금 더 움직여 끝까지 손을 뻗지 않아도 되게 한다
export const DRAG_RATIO = 1.25;
// 차가 기울어 보이는 정도를 정하는 옆 빠르기 (그림용), 그 값을 부드럽게 따라가는 빠르기
export const LEAN_SPEED = 230;
export const LEAN_SMOOTHING = 12;

// 출발 전 3, 2, 1 (초)
export const COUNTDOWN_SECONDS = 3;
// 결승선을 넘은 뒤 차가 서는 빠르기
export const FINISH_BRAKE = 260;
// 화면의 시간 표시를 고치는 간격
export const CLOCK_INTERVAL = 0.1;

// 도로 모양을 미리 계산해 두는 간격 (course.ts)
export const ROAD_SAMPLE_STEP = 10;
// 도로 가장자리 연석 너비
export const CURB_WIDTH = 8;

// 화면 크기(픽셀)로 세계 세로 길이를 정한다: 가로 360에 맞춘 배율로 화면 세로를 채운다
export function viewHeightFor(screen: Size): number {
  if (screen.width <= 0 || screen.height <= 0) return RACER_WORLD_SIZE.height;
  const height = (RACER_WORLD_SIZE.width * screen.height) / screen.width;
  return Math.round(Math.min(MAX_VIEW_HEIGHT, Math.max(MIN_VIEW_HEIGHT, height)));
}

// 장애물 (18-4b): 크기는 가로 × 앞뒤 길이. 부딪히면 잠깐 흔들리고(그동안 다시 안 부딪힘) 느려진다
// - 고깔: 부딪히면 튕겨 나가고 속도가 절반. 부스터 중에는 느려지지 않고 그냥 날려 버린다
// - 기름 웅덩이: 밟으면 한쪽으로 미끄러진다
// - 느린 트럭: 앞에서 천천히 달린다. 뒤에서 박으면 트럭 빠르기로 떨어지고 뒤로 밀린다
export const OBSTACLE_SIZES = {
  cone: { width: 14, length: 14 },
  oil: { width: 34, length: 24 },
  truck: { width: 34, length: 64 },
  tumbleweed: { width: 22, length: 22 },
} as const;
export const CONE_SLOWDOWN = 0.5;
export const CONE_FLY_SPEED = 260;
export const OIL_SLOWDOWN = 0.85;
export const SLIP_SECONDS = 0.8;
export const SLIP_SPEED = 150;
export const TRUCK_SPEED = 150;
export const TRUCK_BUMP_RATIO = 0.8;
export const HIT_SECONDS = 0.7;
// 옆에서 트럭에 닿으면 밀려나는 거리
export const SIDE_PUSH = 6;

// 부스터 (18-4b): 화살표 발판을 밟으면 잠깐, 부스터 캔을 모아 버튼으로 한 칸에 2초
export const BOOST_SPEED = 450;
export const BOOST_ACCELERATION = 700;
export const PAD_BOOST_SECONDS = 1;
export const CAN_BOOST_SECONDS = 2;
export const MAX_BOOST_CANS = 3;
// 길 밖에서는 부스터도 이만큼까지만
export const OFFROAD_BOOST_SPEED = 220;
export const PAD_SIZE = { width: 36, length: 40 };
export const CAN_SIZE = 18;

// AI 상대 (18-4c): 5대, 출발 칸, 생각하는 간격, 경주 붙이기(너무 앞서거나 뒤처지면 살짝 늦추거나 빠르게)
export const RIVAL_COUNT = 5;
export const GRID_ROW_GAP = 60;
export const GRID_COLUMN_OFFSET = 36;
export const RIVAL_THINK_SECONDS = 0.15;
// AI가 앞을 보고 피할 거리, 실수로 못 본 채 달리는 시간
export const RIVAL_LOOK_AHEAD = 260;
export const RIVAL_BLIND_SECONDS = 0.6;
// 내 차와 이만큼 넘게 벌어지면 따라잡기·늦추기를 시작하고, 벌어질수록 세게 (최대 비율)
export const RUBBER_BAND_START = 300;
export const RUBBER_BAND_RANGE = 2500;
export const RUBBER_BAND_SLOW = 0.12;
export const RUBBER_BAND_FAST = 0.1;
// 차끼리 부딪힘: 뒤차는 앞차보다 조금 느려지고, 옆으로 닿으면 서로 밀린다
export const BUMP_SPEED_RATIO = 0.95;
export const BUMP_COOLDOWN = 1;

// 구간별 새 요소 (18-4e)
// 회전초(사막): 도로를 좌우로 굴러다닌다. 부딪히면 고깔처럼 튕겨 나가고 느려진다
export const TUMBLEWEED_SPEED_MIN = 70;
export const TUMBLEWEED_SPEED_MAX = 115;
// 빙판(눈길): 끄는 대로 바로 안 움직이고 미끄러지듯 따라간다 (클수록 덜 미끄러움)
export const ICE_GRIP = 2.4;
// 갈림길(네온 도시): 가운데 섬 폭, 편한 길(울퉁불퉁한 길)의 최고 속도 배율
export const FORK_MEDIAN = 64;
export const ROUGH_SPEED = 0.86;
