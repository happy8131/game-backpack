import type { Size } from '../action/viewport';

// 버블 해달 세계 크기와 움직임 값 (단위: 게임 세계 단위, 초)

// 한 판은 칸(타일)으로 그린 고정 화면: 가로 15칸 × 세로 22칸, 한 칸 24
export const TILE = 24;
export const COLUMNS = 15;
export const ROWS = 22;
export const BUBBLE_WORLD_SIZE: Size = { width: TILE * COLUMNS, height: TILE * ROWS };

// 해달 몸 크기 (발 가운데가 기준점)
export const OTTER_WIDTH = 20;
export const OTTER_HEIGHT = 22;

// 좌우 이동 속도(2026-12-18 130 → 140), 중력, 점프 세기. 점프 최고 높이 ≈ 136 (발판 4칸 간격 96을 넉넉히 넘음)
export const MOVE_SPEED = 140;
export const GRAVITY = 1800;
export const JUMP_SPEED = 700;
// 떨어지는 최고 속도 (너무 빨라 발판을 뚫고 지나가지 않게)
export const MAX_FALL_SPEED = 620;

// 발판 끝에서 걸어 나간 뒤에도 잠깐은 점프할 수 있는 시간, 땅에 닿기 직전에 누른 점프를 기억하는 시간
export const COYOTE_SECONDS = 0.08;
export const JUMP_BUFFER_SECONDS = 0.12;

export const MAX_HEARTS = 3;

// 방울 (18-2b): 바라보는 쪽으로 빠르게 날아가다 느려지면 떠오른다. 떠 있는 동안 밟으면 튀어 오른다
export const BUBBLE_RADIUS = 11;
export const BUBBLE_SHOOT_SPEED = 340;
// 날아가는 동안 줄어드는 속도 (이 값으로 약 0.5초, 95 정도(4칸) 날아간 뒤 떠오르기 시작)
export const BUBBLE_DRAG = 600;
export const BUBBLE_FLOAT_START_SPEED = 40;
export const BUBBLE_RISE_SPEED = 30;
// 쏜 뒤 저절로 터지기까지 시간, 터지기 전 깜빡이는 시간
export const BUBBLE_LIFE_SECONDS = 7;
export const BUBBLE_BLINK_SECONDS = 1.5;
// 연달아 쏘는 최소 간격, 한 화면에 떠 있을 수 있는 최대 방울 수
export const SHOOT_COOLDOWN_SECONDS = 0.28;
export const MAX_BUBBLES = 8;
// 떠 있는 방울을 위에서 밟으면 이 속도로 튀어 오른다 (점프보다 조금 낮음)
export const BUBBLE_BOUNCE_SPEED = 600;

// 적 (18-2c)
// 꽃게: 발판 위를 걷고, 끝에서 돌아서거나 떨어진다. 해달이 위층에 있으면 가끔 뛰어오른다
export const CRAB_WIDTH = 22;
export const CRAB_HEIGHT = 14;
export const CRAB_SPEED = 55;
export const CRAB_JUMP_SPEED = 640;
// 해파리: 발판을 무시하고 대각선으로 떠다니며 벽·천장·바닥에서 튕긴다
export const JELLY_RADIUS = 10;
export const JELLY_SPEED = 48;
// 방울에서 빠져나온 적은 이만큼 빨라진다
export const ANGRY_SPEED_SCALE = 1.6;
// 갇힌 뒤 빠져나오기까지 시간, 빠져나오기 전 방울이 흔들리는 시간
export const ESCAPE_SECONDS = 6;
export const ESCAPE_WARNING_SECONDS = 1.5;
// 붙어 있다고 보는 방울 사이 거리 (연쇄로 같이 터짐)
export const CHAIN_DISTANCE = 26;

// 간식 (잡은 적이 바뀐 것): 떨어져 발판에 놓이고, 해달이 닿으면 줍는다. 이 시간이 지나면 사라진다
export const TREAT_SIZE = 12;
export const TREAT_LIFE_SECONDS = 10;
export const TREAT_BLINK_SECONDS = 2;

// 맞은 뒤 무적 시간, 맞을 때 위로 튕기는 속도
export const INVINCIBLE_SECONDS = 1.6;
export const HURT_BOUNCE_SPEED = 320;
// 마지막 적을 잡은 뒤 간식을 주울 시간을 주고 클리어
export const CLEAR_DELAY_SECONDS = 2.5;

// 물살 경고 (보스 판 빼고): 한 판이 이 시간을 넘기면 남은 적이 모두 화가 나서 빨라진다
export const HURRY_SECONDS = 45;

// 보스 공통 빠르기·공격 간격 (대왕 소라게 기준, 크기는 아래 BOSS_SIZES)
export const BOSS_SPEED = 40;
export const BOSS_ANGRY_SPEED = 66;
export const BOSS_LEAP_SPEED = 680;
export const BOSS_GRAVITY = 1500;
// 공격 간격 (1단계, 체력 절반 아래 2단계)
export const BOSS_ATTACK_SECONDS = 2.8;
export const BOSS_ANGRY_ATTACK_SECONDS = 2;
// 공격 전 예고 시간 (멈춰서 몸을 떤다)
export const BOSS_WINDUP_SECONDS = 0.5;
// 2단계에서 천장에서 꽃게를 떨어뜨리는 간격
export const BOSS_MINION_SECONDS = 7;
// 맞으면 하얗게 번쩍이는 시간
export const BOSS_FLASH_SECONDS = 0.12;
// 성게 가시 (보스가 던지는 공): 반지름, 중력, 수명
export const SPIKE_RADIUS = 6;
export const SPIKE_GRAVITY = 900;
export const SPIKE_LIFE_SECONDS = 3;

// 새 적 (18-2e)
// 복어(동굴): 옆으로 헤엄치며 위아래로 출렁인다. 가끔 부풀면 커지고 그동안은 방울에 갇히지 않는다
export const PUFFER_RADIUS = 10;
export const PUFFER_PUFFED_RADIUS = 15;
export const PUFFER_SPEED = 42;
// 돌진 물고기(산호초): 제 높이를 오가다가 해달이 같은 높이 앞에 있으면 잠깐 떨고 빠르게 돌진한다
export const DART_WIDTH = 24;
export const DART_HEIGHT = 12;
export const DART_SPEED = 40;
export const DART_DASH_SPEED = 170;
// 갈매기(폭풍 바다): 위쪽을 날다가 해달이 있던 자리로 내리꽂고 다시 올라간다
export const GULL_WIDTH = 26;
export const GULL_HEIGHT = 14;
export const GULL_SPEED = 60;
export const GULL_DIVE_SPEED = 170;

// 보스 몸 크기 (18-2e): 소라게는 발 기준, 나머지는 몸 가운데 기준
export const BOSS_SIZES = {
  hermit: { width: 64, height: 50 },
  octopus: { width: 60, height: 52 },
  manta: { width: 84, height: 34 },
  whale: { width: 112, height: 60 },
} as const;

// 아이템 (18-2e 뒤 추가)
// 물대포: 먹으면 방울 대신 물대포 5발. 맞은 적은 가두지 않고 바로 잡히고, 보스는 한 발에 체력 2
export const CANNON_SHOTS = 5;
export const CANNON_DAMAGE = 2;
export const JET_SPEED = 420;
export const JET_LENGTH = 22;
export const JET_HEIGHT = 8;
// 물대포: 적을 한 마리 잡을 때마다 이 확률로 떨어진다 (한 판에 하나, 연쇄로 2마리 이상 잡으면 꼭 떨어짐)
export const CANNON_DROP_CHANCE = 0.15;
// 하트: 하트가 모자랄 때 적을 잡으면 이 확률로 떨어진다 (한 판에 하나)
export const HEART_DROP_CHANCE = 0.2;
// 아이템 크기, 사라지기까지 시간 (마지막 2초는 깜빡임)
// 아이템 크기: 간식(약 14)과 헷갈리지 않게 크게 (2026-12-18 16 → 26)
export const ITEM_SIZE = 26;
export const ITEM_LIFE_SECONDS = 12;
export const ITEM_BLINK_SECONDS = 2;

// 과일 비 (2026-12-18): 보스를 쓰러뜨리면 판 전체에 과일이 우수수 떨어진다. 몇 개를, 몇 초마다 하나씩,
// 쓰러뜨린 뒤 몇 초 안에 주워야 하는지 (그 뒤 클리어, 과일은 마지막 2초 깜빡이다 사라짐)
export const FRUIT_RAIN_COUNT = 18;
export const FRUIT_RAIN_GAP_SECONDS = 0.07;
export const FRUIT_RAIN_SECONDS = 6;
