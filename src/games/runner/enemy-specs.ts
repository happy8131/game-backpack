// 러너 적 종류와 값 (2026-12-20 18-5c). 몹에 닿으면 쓰러진다(사용자 결정), 물풍선으로 잡는다.
// 잡몹은 모두 체력 1, 한 방에 잡힌다 (같은 날 사용자 결정. 두 번 맞는 건 보스만)
// 그림은 draw-enemies.ts (물고기는 아직 코드 도형)

// 고슴도치(걷기), 개구리(뛰기), 벌(날기), 딱정벌레(느리게 걷기), 박쥐(뒤에서 나타남), 바람 정령(밀어내기, 못 잡음),
// 물고기(구름 사이 물에서 튀어 오름, 2026-12-20 사용자 요청: 튀어나올 때 도토리로 잡거나 들어간 틈에 뛰어넘기)
export type EnemyKind = 'hedgehog' | 'frog' | 'bee' | 'beetle' | 'bat' | 'gust' | 'fish';

export type EnemySpec = {
  width: number;
  height: number;
  // 물풍선을 몇 번 맞아야 하는지 (0이면 물풍선이 그냥 지나감)
  hp: number;
  // 움직이는 빠르기 (초당 세계 단위)
  speed: number;
  // 잡았을 때 점수
  points: number;
  // 처음 나오는 스테이지 번호, 고를 때 비중
  from: number;
  weight: number;
};

export const ENEMY_SPECS: Record<EnemyKind, EnemySpec> = {
  hedgehog: { width: 30, height: 22, hp: 1, speed: 55, points: 100, from: 1, weight: 3 },
  bee: { width: 26, height: 20, hp: 1, speed: 75, points: 100, from: 2, weight: 2 },
  frog: { width: 28, height: 24, hp: 1, speed: 150, points: 100, from: 3, weight: 2 },
  beetle: { width: 34, height: 26, hp: 1, speed: 40, points: 100, from: 5, weight: 2 },
  bat: { width: 28, height: 18, hp: 1, speed: 330, points: 150, from: 6, weight: 1 },
  gust: { width: 40, height: 36, hp: 0, speed: 35, points: 0, from: 7, weight: 1 },
  // 물고기는 땅 칸에서 고르지 않고(weight 0) 물 위 구름 사이에 따로 놓는다 (enemy-plan.ts)
  fish: { width: 24, height: 26, hp: 1, speed: 0, points: 150, from: 3, weight: 0 },
};

export const ENEMY_KINDS = Object.keys(ENEMY_SPECS) as EnemyKind[];

// 개구리: 땅에서 쉬는 시간(초)과 뛰는 세기, 중력
export const FROG_REST_SECONDS = 1.2;
export const FROG_HOP_SPEED = 480;
export const ENEMY_GRAVITY = 1500;
// 벌: 땅 위 높이, 위아래 출렁임 크기
export const BEE_ALTITUDE = 62;
export const BEE_WAVE = 18;
// 바람 정령: 닿아 있는 동안 뒤로 미는 빠르기
export const GUST_PUSH = 260;
// 스테이지 길이 1초당 적 수: 1스테이지 ENEMY_DENSITY, 스테이지마다 ENEMY_DENSITY_STEP씩 늘어남
export const ENEMY_DENSITY = 0.14;
export const ENEMY_DENSITY_STEP = 0.015;
// 물고기: 물속에서 기다리는 시간, 그중 튀어 오르기 전 물보라로 알려 주는 시간, 튀어 오르는 세기(물 위 약 120까지, 공중 0.8초),
// 구름 사이 물이 이 폭보다 넓으면 놓을 수 있고, 놓을 확률은 3스테이지 FISH_CHANCE에서 스테이지마다 FISH_CHANCE_STEP씩
// 박쥐가 뒤에서 나오기 전 화면 왼쪽 끝에 경고(!)를 보여 주는 시간 (2026-12-20 버그 고침: 예고 없이 뒤에서 와서
// 앞만 보고 쏘고 뛰다가 영문도 모르게 쓰러졌다)
export const BAT_WARN_SECONDS = 1;

export const FISH_UNDER_SECONDS = 1.5;
export const FISH_WARN_SECONDS = 0.5;
export const FISH_LEAP_SPEED = 600;
export const FISH_GAP_MIN = 64;
export const FISH_CHANCE = 0.35;
export const FISH_CHANCE_STEP = 0.04;
// 턱 오르기 한계 (이보다 높으면 돌아선다)
export const ENEMY_STEP_UP = 8;
