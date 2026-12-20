import { RUNNER_WORLD_SIZE } from './physics';

// 러너 보스 (2026-12-20 18-5e): 4·8·12스테이지 끝의 보스 방. 원작과 다른 우리 보스 3마리.
// 도토리를 여러 번 맞혀 쓰러뜨린다. 보스 몸·던진 것에 닿으면 쓰러짐(몹과 같음).
// 모두 앞뒤로 움직이고(첫 보스는 2026-12-21부터, 좁고 느리게), 마지막은 공격을 섞는다(SPEC). 그림은 18-5g, 지금은 코드 도형

// 두더지 대장(흙덩이), 너구리 두목(튀는 솔방울), 곰 임금(꿀단지·굴러오는 통나무·곧게 날아오는 돌)
export type BossKind = 'mole' | 'raccoon' | 'bear';

export type BossSpec = {
  width: number;
  height: number;
  hp: number;
  // 공격 간격(초), 체력이 절반 아래면 이 간격으로 빨라짐
  interval: number;
  angryInterval: number;
  // 앞뒤로 움직이는 폭과 빠르기 (0이면 제자리)
  patrol: number;
  speed: number;
};

// 2026-12-21 사용자 요청 "움직임 범위 넓게": 앞뒤 폭 두더지 110→170, 너구리 130→220, 곰 150→250 (빠르기도 조금 올려 한 번 오가는 시간이 너무 길지 않게)
export const BOSS_SPECS: Record<BossKind, BossSpec> = {
  // 2026-12-21 사용자 요청 "4스테이지 보스도 움직이게": 제자리 → 너구리보다 좁고 느리게 앞뒤로
  mole: { width: 70, height: 60, hp: 8, interval: 1.7, angryInterval: 1.3, patrol: 170, speed: 60 },
  // 2026-12-20 18-5f 균형(봇 20판씩): 너구리가 곰보다 어려워서 너구리 체력 12→10·간격 1.5→1.55·솔방울 낮게 튐, 곰 간격 1.4→1.28(체력은 사용자 요청으로 16 그대로)
  raccoon: { width: 62, height: 70, hp: 10, interval: 1.55, angryInterval: 1.2, patrol: 220, speed: 85 },
  bear: { width: 86, height: 92, hp: 16, interval: 1.28, angryInterval: 0.98, patrol: 250, speed: 75 },
};

// 가로 화면 난이도 (2026-12-21 사용자 요청 "보스 더 세게"): 모든 보스의 공격 간격에 곱한다 (체력은 그대로)
export const BOSS_INTERVAL_SCALE = 0.85;

// 보스가 나오는 스테이지 번호
export const BOSS_STAGES: Readonly<Record<number, BossKind>> = { 4: 'mole', 8: 'raccoon', 12: 'bear' };

// 보스 방 폭(화면 폭과 같음), 보스가 서는 곳(방 오른쪽 끝에서), 걸어 들어오는 빠르기, 쓰러뜨린 점수,
// 쓰러진 뒤 깰 때까지 시간
export const BOSS_ROOM_WIDTH = RUNNER_WORLD_SIZE.width;
export const BOSS_HOME_FROM_RIGHT = 24;
export const BOSS_ENTER_SPEED = 120;
export const BOSS_POINTS = 1000;
export const BOSS_DEFEAT_SECONDS = 1.8;
// 보스 예고 (2026-12-20 사용자 요청 "예고 없이 나타나 닿아 죽는다"): 보스 방 이만큼 앞에서부터 배경이 어두워지고 경고,
// 보스가 걸어 들어온 뒤 한마디 하는 시간(이 동안과 걸어 들어오는 동안은 사람도 멈추고 보스도 공격·충돌 없음), 배경 어둡기
export const BOSS_WARN_DISTANCE = 480;
export const BOSS_INTRO_SECONDS = 2.2;
export const BOSS_DIM = 0.35;
// 보스가 나타날 때 채우는 에너지 (막대 전체 대비, 2026-12-20 사용자 결정 50%)
export const BOSS_ENERGY_REFILL = 0.5;

// 던지는 것: 포물선으로 날아오는 시간(초), 떨어지는 힘, 크기
export const SHOT_GRAVITY = 900;
// 2026-12-21 가로 화면 난이도: 1.1 → 0.95 (더 빠르게 날아옴)
export const SHOT_FLIGHT_SECONDS = 0.95;
export const SHOT_RADIUS = { clod: 9, cone: 9, honey: 10, log: 13, stone: 8 } as const;
// 굴러오는 통나무·곧게 날아오는 돌 빠르기
// 2026-12-21 가로 화면 난이도: 210 → 240, 260 → 300
export const LOG_SPEED = 240;
export const STONE_SPEED = 300;
