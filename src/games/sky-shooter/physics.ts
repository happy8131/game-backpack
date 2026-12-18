import type { Size } from '../action/viewport';

// 비행기 슈팅 세계 크기와 움직임 값 (단위: 게임 세계 단위, 초). y는 아래로 갈수록 커진다.
// 각도(heading)는 0 = 아래쪽, 양수 = 오른쪽으로 기울어짐.

export const SKY_WORLD_SIZE: Size = { width: 360, height: 600 };

// 내 비행기: 시작 위치(가운데 좌표), 그림 크기, 판정 반지름(그림보다 훨씬 작게 해서 아슬아슬하게 피할 수 있게)
export const PLAYER_START = { x: 180, y: 500 };
export const PLAYER_SIZE = { width: 36, height: 40 };
export const PLAYER_HIT_RADIUS = 8;
// 화면 가장자리에서 이만큼은 떨어져 있게 한다
export const PLAYER_MARGIN = { x: 20, top: 140, bottom: 24 };
// 손가락이 움직인 만큼보다 조금 더 움직여서 끝까지 손을 뻗지 않아도 되게 한다
export const DRAG_RATIO = 1.25;

// 자동 발사 (2026-12-15: 너무 빠르다는 의견으로 총알 속도 720 → 480)
// 공격 단계 (2026-12-18 결정): 1단계에서 시작, 파워업 아이템을 먹으면 3단계까지 오르고 맞으면 한 단계 내려간다
// - 1단계: 가운데 한 줄, 느린 연사
// - 2단계: 두 줄 (예전 기본 공격과 같음)
// - 3단계: 세 줄 (가운데 + 양옆이 살짝 벌어짐), 연사는 2단계와 같음
export const MIN_POWER = 1;
export const MAX_POWER = 3;
export const FIRE_INTERVALS: Record<number, number> = { 1: 0.24, 2: 0.15, 3: 0.15 };
export const PLAYER_BULLET_SPEED = 480;
export const PLAYER_BULLET_SIZE = { width: 4, height: 14 };
// 2단계 두 줄 간격(가운데에서 좌우로)
export const PLAYER_BULLET_OFFSET_X = 8;
// 3단계 양옆 총알: 가운데에서 떨어진 거리와 바깥으로 벌어지는 가로 속도
export const SIDE_BULLET_OFFSET_X = 12;
export const SIDE_BULLET_SPREAD = 70;
// 발사음은 이 횟수마다 한 번만 낸다 (계속 울리면 시끄러움)
export const SHOOT_SOUND_EVERY = 2;
// 총구 불꽃이 보이는 시간
export const MUZZLE_SECONDS = 0.05;

// 적 총알 등급 (2026-12-18 결정: 중간 보스부터 강한 느낌이 나게 굵고 색이 다른 총알)
// 0 잡몹(분홍), 1 중간 보스(주황), 2 보스(붉은 보라, 가장 굵고 빛남).
// 그리는 크기만큼 맞는 범위를 키우면 너무 어려워서, 맞는 범위는 조금만 키운다
export const BULLET_TIER = { normal: 0, elite: 1, boss: 2 } as const;
export type BulletTier = (typeof BULLET_TIER)[keyof typeof BULLET_TIER];
export const ENEMY_BULLET_DRAW_RADIUS: Record<BulletTier, number> = { 0: 5, 1: 7, 2: 9 };
export const ENEMY_BULLET_HIT_RADIUS: Record<BulletTier, number> = { 0: 5, 1: 5.5, 2: 6.5 };

// 하트와 맞은 뒤 잠깐 무적인 시간 (2026-12-15 결정: 러너처럼 하트 3개)
export const MAX_HEARTS = 3;
export const INVINCIBLE_SECONDS = 1.5;
export const SHAKE_SECONDS = 0.3;
// 맞은 칸이 하얗게 번쩍이는 시간
export const FLASH_SECONDS = 0.08;

// 아이템 (2026-12-18 결정): 적을 잡으면 가끔 떨어져 천천히 내려온다. 내 비행기가 닿으면 먹는다
// - 파워업: 잡을 때마다 10% 확률. 중간 보스는 꼭 떨어뜨린다. 오래 안 나오면(PITY 마리) 꼭 떨어진다.
//   화면에 하나만. 3단계에서 먹으면 보너스 점수
// - 하트: 하트가 3개 미만일 때 잡으면 4% 확률, 한 판에 최대 하나 (안 나올 수도 있음).
//   맞은 뒤 COOLDOWN 초 동안은 떨어지지 않는다 (2026-12-18: 맞자마자 나와서 무적 같다는 의견으로 12% → 4%, 대기 시간 추가)
export const POWER_DROP_CHANCE = 0.1;
export const POWER_DROP_PITY_KILLS = 12;
export const HEART_DROP_CHANCE = 0.04;
export const HEART_DROP_COOLDOWN_SECONDS = 25;
export const ITEM_SIZE = 24;
export const ITEM_FALL_SPEED = 70;
export const ITEM_SWAY = { amplitude: 18, speed: 2.2 };
// 내 비행기가 아이템을 먹는 거리 (총알 판정보다 넉넉하게)
export const ITEM_PICKUP_RADIUS = 24;

// 필살기 (2026-12-18 결정): 게이지가 다 차면 한 번 쓸 수 있다. 한 번만 모아 둘 수 있고(가득 차면 더 쌓이지 않음),
// 써야 다시 모인다. 쓰면 화면의 적 총알을 모두 지우고 모든 적과 보스에 큰 피해, 잠깐 무적
// 게이지: 내 총알이 맞을 때, 적을 잡을 때 차고, 내가 맞으면 크게 찬다(반격 기회)
export const SPECIAL_MAX = 100;
export const SPECIAL_PER_HIT = 0.5;
export const SPECIAL_PER_KILL = 2;
export const SPECIAL_PER_ELITE = 15;
export const SPECIAL_PER_HURT = 30;
// 적에게 주는 피해(중간 보스도 한 번에 부서짐), 보스 체력의 몇 %, 보스 부품(포대·조각) 피해
export const SPECIAL_ENEMY_DAMAGE = 20;
export const SPECIAL_BOSS_RATIO = 0.12;
export const SPECIAL_PART_DAMAGE = 8;
// 쓰고 나서 무적 시간, 화면이 하얗게 번쩍이는 시간
export const SPECIAL_INVINCIBLE_SECONDS = 2;
export const SPECIAL_FLASH_SECONDS = 0.45;

// 적 종류
// - scout(정찰기): 여러 모양으로 무리 지어 날아옴, 안 쏨 (빠른 스테이지에서는 쏨)
// - zigzag(지그재그기): S자로 흔들리며 내려오며 쏨
// - gunner(포대기): 멈춰서 3갈래로 쏘다가 빠져나감
// - diver(돌진기): 멈칫한 뒤 내 비행기 쪽으로 돌진
// - sniper(저격기): 조준선을 보여 준 뒤 빠른 총알을 쏨
// - shield(방패기, 9스테이지부터): 아래쪽 방패가 가운데로 오는 총알을 막음. 옆을 맞히거나 방패를 부숴야 함
// - mine(기뢰, 9스테이지부터): 떠내려오다 시간이 지나면 터지며 총알을 사방으로. 부숴도 작게 터짐
// - elite(중간 보스): 크고 체력 12 (2026-12-16: 6 → 8, 2026-12-18: 3단계 공격에 맞춰 8 → 12), 화면에 들어오는 순간부터 부채꼴과 일렬탄을 번갈아 쏨
// 2026-12-18: 지그재그기 2 → 3, 포대기 7 → 9, 저격기 4 → 5. 공격 단계가 스테이지를 넘어 유지되어 한 번 더 단단하게:
// 정찰기 1 → 2(사용자 요청으로 다시 1), 지그재그기 → 4, 돌진기 2 → 3, 포대기 → 12, 저격기 → 7, 방패기 4 → 6(방패 6 → 8), 기뢰 3 → 4, 중간 보스 → 16
export const ENEMY_KINDS = {
  scout: { width: 30, height: 28, hp: 1, speed: 170, color: '#e5484d' },
  zigzag: { width: 32, height: 30, hp: 4, speed: 115, color: '#8e4ec6' },
  gunner: { width: 44, height: 38, hp: 12, speed: 95, color: '#f76b15' },
  diver: { width: 30, height: 34, hp: 3, speed: 130, color: '#12a594' },
  sniper: { width: 36, height: 30, hp: 7, speed: 100, color: '#d6409f' },
  shield: { width: 48, height: 40, hp: 6, speed: 85, color: '#4a8fd9' },
  mine: { width: 28, height: 28, hp: 4, speed: 55, color: '#8b95a7' },
  elite: { width: 56, height: 46, hp: 16, speed: 150, color: '#d4a73a' },
} as const;

export type EnemyKind = keyof typeof ENEMY_KINDS;

// 포대기가 멈춰 있는 시간, 멈춘 뒤 쏘는 빠르기 배율
export const GUNNER_HOLD_SECONDS = 5;
export const GUNNER_FIRE_RATIO = 0.7;
// 돌진기: 멈칫하는 시간, 돌진 속도
export const DIVER_AIM_SECONDS = 0.55;
export const DIVER_CHARGE_SPEED = 430;
// 저격기: 조준선을 보여 주는 시간(마지막 LOCK 초는 조준이 고정됨), 쏘는 횟수, 총알 속도 배율
export const SNIPER_AIM_SECONDS = 1.0;
export const SNIPER_LOCK_SECONDS = 0.3;
export const SNIPER_SHOTS = 3;
export const SNIPER_BULLET_RATIO = 1.9;

// 방패기: 방패 체력, 방패가 막는 가로 범위(가운데에서 좌우로), 멈춰 있는 시간
// (내 총알 두 줄이 ±8에 나가므로 정면에서는 둘 다 막히고, 옆으로 비켜 쏘면 날개에 맞는다)
export const SHIELD_HP = 8;
export const SHIELD_HALF_WIDTH = 13;
export const SHIELD_HOLD_SECONDS = 7;
// 기뢰: 터지기까지 시간, 이 높이를 지나면 바로 터짐(화면 높이 비율), 터질 때 총알 수(저절로 / 부쉈을 때), 총알 속도 배율
export const MINE_FUSE_SECONDS = 4.5;
export const MINE_FUSE_Y_RATIO = 0.6;
export const MINE_BURST = 10;
export const MINE_KILL_BURST = 6;
export const MINE_BULLET_RATIO = 0.7;

// 중간 보스: 멈춰서 좌우로 흔들리며 버티는 시간, 흔들림 폭·빠르기, 사격 간격 배율(일반 적보다 자주)
export const ELITE_HOLD_SECONDS = 9;
export const ELITE_SWAY = { amplitude: 45, speed: 1.6 };
export const ELITE_FIRE_RATIO = 0.75;
// 중간 보스가 나온 뒤 다음 일반 무리까지 비워 두는 시간(초)
export const ELITE_BREAK_SECONDS = 4;

// 보스: 대포형(부채꼴), 회전형(원형·나선), 쌍포형(양쪽 조준·탄막 벽), 요새(최종 보스, 셋을 섞음),
// 레이저형(9스테이지), 모함형(10스테이지, 포대를 먼저 부숴야 함), 분열형(11스테이지, 둘로 갈라짐),
// 최종 요새 강화판(12스테이지, 4단계에 레이저).
// 보스마다 동작·그리기는 bosses/ 폴더에 따로 있다.
export type BossKind = 'cannon' | 'spinner' | 'twin' | 'fortress' | 'laser' | 'carrier' | 'splitter' | 'citadel';
export const BOSS_SIZES: Record<BossKind, Size> = {
  cannon: { width: 124, height: 66 },
  spinner: { width: 96, height: 96 },
  twin: { width: 124, height: 66 },
  fortress: { width: 170, height: 90 },
  laser: { width: 150, height: 70 },
  carrier: { width: 176, height: 76 },
  splitter: { width: 132, height: 84 },
  citadel: { width: 170, height: 90 },
};
// 보스가 내려와 멈추는 높이(가운데 좌표)와 내려오는 속도
export const BOSS_STOP_Y = 115;
export const BOSS_ENTER_SPEED = 70;
// 보스 경고 시간
export const BOSS_WARNING_SECONDS = 1.8;

// 배경 별이 흐르는 속도
export const SCROLL_SPEED = 80;
