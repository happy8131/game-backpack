import type { StageDefinition } from '../stages';
import type { BossKind, EnemyKind } from './physics';

// 게임 id (catalog.ts와 같음). 진행 기록 저장 키로 쓴다.
export const SKY_SHOOTER_GAME_ID = 'sky-shooter';

export type SkyShooterConfig = {
  // 보스 전에 나오는 적 무리 수와 무리 사이 간격(초)
  waveCount: number;
  waveGap: number;
  // 이 스테이지에 나오는 적 종류 (첫 무리는 늘 첫 번째 종류)
  kinds: readonly EnemyKind[];
  // 중간 보스 등장: 등장마다 몇 마리가 함께 나오는지 (빈 배열이면 없음). 무리 사이사이에 고르게 끼워 넣는다
  elites: readonly number[];
  // 적 이동 속도 배율
  enemySpeed: number;
  // 적 한 대가 총알을 쏘는 간격(초)과 총알 속도 (2026-12-15: 거의 안 쏜다는 의견으로 1.6~2.4 → 1.1~1.9)
  enemyFireInterval: number;
  enemyBulletSpeed: number;
  boss: {
    kind: BossKind;
    hp: number;
    // 한 번 공격하는 간격(초)과 총알 속도
    fireInterval: number;
    bulletSpeed: number;
    // 보스전 중에 나오는 부하: 종류와 무리 사이 간격(초). null이면 부하 없음
    // (2026-12-15 결정: 2스테이지부터 조금씩, 뒤로 갈수록 종류가 늘고 자주)
    minions: { kinds: readonly EnemyKind[]; interval: number } | null;
    // 보스가 자리를 잡은 뒤 몇 초에 중간 보스 1마리가 더 나오는지. null이면 안 나옴 (2026-12-16 결정: 마지막 스테이지만)
    eliteAt: number | null;
  };
};

// 하트 3개는 그대로 두고 3번 맞으면 실패. 별은 맞은 횟수 대신 점수로 매긴다 (scoring.ts)
// 별 기준: 기본 점수 대비 비율 (2026-12-16 결정: 95% 이상 5개, 85% 4개, 65% 3개, 45% 2개, 클리어 1개)
export type ScoreStars = { five: number; four: number; three: number; two: number };
const SCORE_STARS: ScoreStars = { five: 0.95, four: 0.85, three: 0.65, two: 0.45 };
export const SKY_SHOOTER_MAX_STARS = 5;

export type SkyShooterStage = StageDefinition<SkyShooterConfig, ScoreStars>;

// 스테이지 8개 (2026-12-15 결정): 1~3에서 보스 3종을 한 번씩, 4~7에서 더 강하게 다시, 8은 최종 보스(요새).
// 2스테이지부터 중간 보스가 무리 사이에 나오고(뒤로 갈수록 2~3마리 함께), 보스전에 부하가 나온다. 뒤로 갈수록 적 종류가 늘고(돌진기 3, 포대기 4, 저격기 5부터) 무리가 많고 빠르고 자주 쏜다.
// 적 배치는 스테이지 id를 시드로 만들어 같은 스테이지는 늘 같다.
// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다.
export const SKY_SHOOTER_STAGES: readonly SkyShooterStage[] = [
  {
    id: 'sky-1',
    config: {
      elites: [],
      waveCount: 12, waveGap: 2.4, kinds: ['scout', 'zigzag'], enemySpeed: 1,
      enemyFireInterval: 1.9, enemyBulletSpeed: 210,
      boss: {
        kind: 'cannon', hp: 60, fireInterval: 1.4, bulletSpeed: 210,
        minions: null,
        eliteAt: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-2',
    config: {
      elites: [1],
      waveCount: 13, waveGap: 2.3, kinds: ['scout', 'zigzag'], enemySpeed: 1.05,
      enemyFireInterval: 1.75, enemyBulletSpeed: 220,
      boss: {
        kind: 'spinner', hp: 80, fireInterval: 1.9, bulletSpeed: 180,
        minions: { kinds: ['scout'], interval: 5.5 },
        eliteAt: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-3',
    config: {
      elites: [1],
      waveCount: 14, waveGap: 2.2, kinds: ['scout', 'zigzag', 'diver'], enemySpeed: 1.1,
      enemyFireInterval: 1.6, enemyBulletSpeed: 230,
      boss: {
        kind: 'twin', hp: 100, fireInterval: 1.2, bulletSpeed: 225,
        minions: { kinds: ['scout', 'zigzag'], interval: 5 },
        eliteAt: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-4',
    config: {
      elites: [2],
      waveCount: 15, waveGap: 2.15, kinds: ['scout', 'zigzag', 'diver', 'gunner'], enemySpeed: 1.12,
      enemyFireInterval: 1.5, enemyBulletSpeed: 240,
      boss: {
        kind: 'cannon', hp: 120, fireInterval: 1.15, bulletSpeed: 235,
        minions: { kinds: ['scout', 'zigzag', 'diver'], interval: 4.5 },
        eliteAt: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-5',
    config: {
      elites: [1, 2],
      waveCount: 16, waveGap: 2.1, kinds: ['scout', 'zigzag', 'diver', 'gunner', 'sniper'], enemySpeed: 1.15,
      enemyFireInterval: 1.4, enemyBulletSpeed: 250,
      boss: {
        kind: 'spinner', hp: 140, fireInterval: 1.6, bulletSpeed: 195,
        minions: { kinds: ['scout', 'zigzag', 'diver'], interval: 4.2 },
        eliteAt: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-6',
    config: {
      elites: [2, 2],
      waveCount: 17, waveGap: 2.0, kinds: ['scout', 'zigzag', 'diver', 'gunner', 'sniper'], enemySpeed: 1.2,
      enemyFireInterval: 1.3, enemyBulletSpeed: 260,
      boss: {
        kind: 'twin', hp: 160, fireInterval: 1.0, bulletSpeed: 250,
        minions: { kinds: ['scout', 'zigzag', 'diver', 'sniper'], interval: 4 },
        eliteAt: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-7',
    config: {
      elites: [2, 3],
      waveCount: 18, waveGap: 1.95, kinds: ['scout', 'zigzag', 'diver', 'gunner', 'sniper'], enemySpeed: 1.25,
      enemyFireInterval: 1.2, enemyBulletSpeed: 270,
      boss: {
        kind: 'spinner', hp: 180, fireInterval: 1.4, bulletSpeed: 210,
        minions: { kinds: ['scout', 'zigzag', 'diver', 'sniper'], interval: 3.6 },
        eliteAt: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-8',
    config: {
      elites: [3, 3],
      waveCount: 20, waveGap: 1.9, kinds: ['scout', 'zigzag', 'diver', 'gunner', 'sniper'], enemySpeed: 1.3,
      enemyFireInterval: 1.1, enemyBulletSpeed: 280,
      boss: {
        kind: 'fortress', hp: 260, fireInterval: 1.1, bulletSpeed: 240,
        minions: { kinds: ['scout', 'zigzag', 'diver', 'sniper'], interval: 3.2 },
        eliteAt: 5,
      },
    },
    stars: SCORE_STARS,
  },
];

export function findSkyShooterStage(stageId: string): SkyShooterStage {
  return SKY_SHOOTER_STAGES.find((stage) => stage.id === stageId) ?? SKY_SHOOTER_STAGES[0];
}
