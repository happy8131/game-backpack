// 러너 적 종류와 값 (2026-12-20 18-5c). 몹에 닿으면 쓰러진다(사용자 결정), 물풍선으로 잡는다.
// 잡몹은 모두 체력 1, 한 방에 잡힌다 (같은 날 사용자 결정. 두 번 맞는 건 보스만)
// 그림은 18-5g, 지금은 코드 도형(draw-enemies.ts)

// 고슴도치(걷기), 개구리(뛰기), 벌(날기), 딱정벌레(느리게 걷기), 박쥐(뒤에서 나타남), 바람 정령(밀어내기, 못 잡음)
export type EnemyKind = 'hedgehog' | 'frog' | 'bee' | 'beetle' | 'bat' | 'gust';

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
// 턱 오르기 한계 (이보다 높으면 돌아선다)
export const ENEMY_STEP_UP = 8;
