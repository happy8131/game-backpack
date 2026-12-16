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

// 자동 발사: 두 줄로 나가는 총알 (2026-12-15: 너무 빠르다는 의견으로 720 → 480)
export const FIRE_INTERVAL = 0.15;
export const PLAYER_BULLET_SPEED = 480;
export const PLAYER_BULLET_SIZE = { width: 4, height: 14 };
export const PLAYER_BULLET_OFFSET_X = 8;
// 발사음은 이 횟수마다 한 번만 낸다 (계속 울리면 시끄러움)
export const SHOOT_SOUND_EVERY = 2;
// 총구 불꽃이 보이는 시간
export const MUZZLE_SECONDS = 0.05;

export const ENEMY_BULLET_RADIUS = 5;

// 하트와 맞은 뒤 잠깐 무적인 시간 (2026-12-15 결정: 러너처럼 하트 3개)
export const MAX_HEARTS = 3;
export const INVINCIBLE_SECONDS = 1.5;
export const SHAKE_SECONDS = 0.3;
// 맞은 칸이 하얗게 번쩍이는 시간
export const FLASH_SECONDS = 0.08;

// 적 종류
// - scout(정찰기): 여러 모양으로 무리 지어 날아옴, 안 쏨 (빠른 스테이지에서는 쏨)
// - zigzag(지그재그기): S자로 흔들리며 내려오며 쏨
// - gunner(포대기): 멈춰서 3갈래로 쏘다가 빠져나감
// - diver(돌진기): 멈칫한 뒤 내 비행기 쪽으로 돌진
// - sniper(저격기): 조준선을 보여 준 뒤 빠른 총알을 쏨
// - shield(방패기, 9스테이지부터): 아래쪽 방패가 가운데로 오는 총알을 막음. 옆을 맞히거나 방패를 부숴야 함
// - mine(기뢰, 9스테이지부터): 떠내려오다 시간이 지나면 터지며 총알을 사방으로. 부숴도 작게 터짐
// - elite(중간 보스): 크고 체력 8 (2026-12-16: 6 → 8), 화면에 들어오는 순간부터 부채꼴과 일렬탄을 번갈아 쏨 (2026-12-16 결정)
export const ENEMY_KINDS = {
  scout: { width: 30, height: 28, hp: 1, speed: 170, color: '#e5484d' },
  zigzag: { width: 32, height: 30, hp: 2, speed: 115, color: '#8e4ec6' },
  gunner: { width: 44, height: 38, hp: 7, speed: 95, color: '#f76b15' },
  diver: { width: 30, height: 34, hp: 2, speed: 130, color: '#12a594' },
  sniper: { width: 36, height: 30, hp: 4, speed: 100, color: '#d6409f' },
  shield: { width: 48, height: 40, hp: 4, speed: 85, color: '#4a8fd9' },
  mine: { width: 28, height: 28, hp: 3, speed: 55, color: '#8b95a7' },
  elite: { width: 56, height: 46, hp: 8, speed: 150, color: '#d4a73a' },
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
export const SHIELD_HP = 6;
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
