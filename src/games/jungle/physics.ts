import type { Size } from '../action/viewport';

// 정글 모험 규칙 상수 (19-3a, 2026-12-25). 단위는 게임 세계 단위와 초
// 세로 화면 (2026-12-25 사용자 요청, 가로 → 세로): 보이는 폭을 340으로 줄이고 높이(땅 위치)는 그대로.
// 화면에 남는 위·아래는 하늘과 흙으로 채운다 (GameCanvas bleed). 조작 버튼은 게임판 아래
export const JUNGLE_WORLD_SIZE: Size = { width: 340, height: 270 };
// 세로 화면에서 세계 밖까지 그리는 여유 (하늘 위, 흙 아래, 양옆)
export const DRAW_BLEED = 600;
export const GROUND_Y = 215;
// 이보다 아래로 떨어지면 구덩이에 빠진 것
export const FALL_LIMIT = JUNGLE_WORLD_SIZE.height + 40;

// 주인공 (아기 곰): 몸 크기, 걷기, 점프
export const PLAYER_WIDTH = 24;
export const PLAYER_HEIGHT = 30;
export const WALK_SPEED = 150;
// 폭포 월드 (19-3c3): 물 높이 (땅 윗면 215보다 조금 아래). 몸이 이만큼 잠기면 빠진 것
export const WATER_SURFACE = 226;
export const WATER_DROWN_DEPTH = 22;
// 물에 빠지면 이 빠르기로 가라앉는다
export const WATER_SINK_SPEED = 130;
// 통나무가 물 위로 나온 만큼 (윗면 = 물 높이 - 이것)
export const LOG_FLOAT = 11;
// 물기둥: 한 바퀴(물속 → 솟음 → 머묾 → 내려감)와 다 솟을 때 띄우는 빠르기
export const SPOUT_CYCLE = 3.4;
export const SPOUT_BOOST = 620;
// 수레 판 (19-3c2): 수레가 저절로 달리는 빠르기
export const CART_SPEED = 200;
// 땅에서 걷기 빠르기가 붙는 정도, 공중에서 방향을 바꾸는 정도 (초당)
export const GROUND_ACCEL = 1600;
// 얼음 땅 (19-3c4): 빨라지기·서기가 느리다 (손을 떼도 쭉 미끄러짐)
export const ICE_ACCEL = 330;
export const ICE_FRICTION = 190;
export const AIR_ACCEL = 900;
export const GRAVITY = 2000;
// 점프: 약 100 높이. 날다람쥐와 탄 동물은 짧게 누르면 손을 뗄 때 위로 가는 빠르기를 줄여 덜 높이 뛴다 (곰은 늘 100)
export const JUMP_SPEED = 640;
export const JUMP_CUT = 0.5;
// 땅 끝을 막 벗어난 뒤에도 점프를 받아 주는 시간
export const COYOTE_SECONDS = 0.08;
export const MAX_FALL_SPEED = 900;

// 밟기: 밟으면 튕긴다. 점프를 누르고 있으면 더 높이
export const STOMP_BOUNCE = 380;
export const STOMP_BOUNCE_HELD = 600;
// 이만큼 위에서 내려와 닿으면 밟은 것으로 본다
export const STOMP_TOLERANCE = 8;

// 구르기: 앞으로 빠르게 굴러 적을 쓰러뜨린다. 잡을 때마다 길어지고, 구르는 중엔 땅을 벗어나도 잠깐 점프할 수 있다
export const ROLL_SECONDS = 0.45;
export const ROLL_SPEED = 300;
export const ROLL_EXTEND = 0.25;
export const ROLL_COOLDOWN = 0.3;
export const ROLL_AIR_JUMP_SECONDS = 0.15;
// 구르다 뛰면 앞으로 가는 빠르기가 남는다. 공중에서 천천히 줄어든다 (초당 비율)
export const MOMENTUM_DECAY = 0.6;
// 구를 때 몸 높이 (공처럼 작아짐)
export const ROLL_HEIGHT = 22;

// 코코넛: 몸 앞 이 거리 안에서 구르기 버튼 = 집기. 들면 조금 느리게 걷는다
export const GRAB_DISTANCE = 30;
export const CARRY_SPEED_RATE = 0.85;
export const COCONUT_RADIUS = 9;
// 던지기: 가슴 높이에서 앞으로 낮게 던져 땅에서 굴러간다 (높이 던지면 바로 앞 땅 적 위로 넘어가 버려서 낮게). 옆으로 빠르기는 heroes.ts
export const THROW_SPEED_Y = -80;
// 던지는 높이: 발에서 몸 높이보다 이만큼 아래 (가슴)
export const THROW_HEIGHT_DROP = 6;
export const COCONUT_GRAVITY = 1400;
// 굴러가며 잡을 수 있는 적 수. 다음 적·벽에 닿으면 깨진다
export const COCONUT_MAX_KILLS = 2;
// 화면 밖으로 이만큼 나가면 없앤다
export const COCONUT_OFFSCREEN = 80;

// 목숨 (2026-12-25 사용자 결정): 🎈×1로 시작. 혼자일 때 맞거나 구덩이에 빠지면 하나 잃고, 0이 되면 게임 오버.
// 쓰러진 뒤 잠시 뒤 마지막 깃발에서 다시, 잠깐 무적
export const START_LIVES = 1;
// 한 판에서 과일을 이만큼 모을 때마다 목숨 +1 (큰 송이는 과일 10개로 센다)
export const FRUITS_PER_LIFE = 30;
export const FRUIT_BUNCH_VALUE = 10;
// 풍선: 닿으면 목숨 + (빨강 1, 초록 2, 파랑 3)
export const BALLOON_RADIUS = 10;
export const DOWN_SECONDS = 1.1;
export const RESPAWN_INVINCIBLE = 1.5;

// 점수: 과일, 적 잡기. 쓰러지면 깎인다 (별은 점수 비율로, 쓰러지면 그만큼 별이 줄어든다)
export const FRUIT_POINTS = 100;
export const ENEMY_POINTS = 200;
export const DOWN_PENALTY = 300;
export const FRUIT_RADIUS = 8;

// 화면 따라가기: 주인공이 화면 왼쪽에서 이 비율쯤에 오도록
export const CAMERA_LEAD = 0.3;
export const CAMERA_FOLLOW = 8;

// 둘이 있을 때 맞으면 맞은 쪽은 도망가고 짝이 나온다. 그동안 잠깐 무적 (19-3b)
export const SWAP_HIT_INVINCIBLE = 1.2;
// 날다람쥐가 투구 쓴 적을 밟고 튕긴 직후 그 적과 다시 닿아도 봐주는 시간
export const BOUNCE_GRACE = 0.15;
// 고무 타이어 (2027-01-01 동굴 6): 밟는 높이(땅에서), 반폭. 그냥 밟으면 낮게(약 22), 점프를 누르면 높게(약 200) 튄다
export const TIRE_TOP = 20;
export const TIRE_HALF = 20;
export const TIRE_LOW_SPEED = 300;
export const TIRE_HIGH_SPEED = 900;
// 닿기 조금 전·조금 뒤에 눌러도 높이 뛴다
export const TIRE_PRESS_SECONDS = 0.15;
// 상자 (짝 상자·동물 상자) 크기
export const BOX_SIZE = 26;

// 대나무 대포 (19-3b): 들어가면 숨는다. 자동 대포는 잠시 뒤 정해진 방향으로, 도는 대포는 ⤴를 누를 때 바라보는 방향으로 쏜다
export const CANNON_RADIUS = 20;
export const CANNON_AUTO_DELAY = 0.4;
export const LAUNCH_SPEED = 520;
// 쏜 뒤 이 시간 동안 곧게 날고, 그다음은 떨어진다
export const LAUNCH_STRAIGHT_SECONDS = 0.6;
// 막 나온 대포에 바로 다시 들어가지 않게
export const CANNON_REENTER_SECONDS = 0.3;

// 덩굴 (19-3b): 혼자 흔들린다. 공중에서 닿으면 매달리고, ⤴로 뛰어내린다 (◀ ▶를 누르고 있으면 그쪽, 아니면 흔들리는 쪽)
export const VINE_SWING = 0.6;
export const VINE_PERIOD = 2.2;
export const VINE_GRAB_DISTANCE = 24;
export const VINE_RELEASE_SPEED = 300;
export const VINE_RELEASE_JUMP = 560;
export const VINE_REGRAB_SECONDS = 0.35;

// 기둥·줄 오르기 (2026-12-31 정글 맵 개편)
export const CLIMB_UP_SPEED = 115;
export const CLIMB_DOWN_SPEED = 150;
export const CLIMB_GRAB_DISTANCE = 15;
export const CLIMB_REGRAB_SECONDS = 0.35;
export const CLIMB_JUMP = 560;
export const CLIMB_JUMP_SPEED = 200;
export const ROPE_JUMP_SPEED = 260;
// 놓은 줄이 처음 자리로 돌아오는 빠르기 배수
export const ROPE_RETURN_RATE = 1.8;
// 위아래로 따라가는 화면: 주인공 발이 화면의 이 높이쯤에 오도록 (level.ceiling이 있는 코스만)
export const CAMERA_FEET_Y = 150;
export const CAMERA_FOLLOW_Y = 5;
