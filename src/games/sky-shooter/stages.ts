import { SCORE_MAX_STARS, SCORE_STARS, type ScoreStars } from '../score-stars';
import type { StageDefinition } from '../stages';
import type { BossKind, EnemyKind } from './physics';
import type { StageBossSprite } from './sprites';

// 게임 id (catalog.ts와 같음). 진행 기록 저장 키로 쓴다.
export const SKY_SHOOTER_GAME_ID = 'sky-shooter';

// 배경: sky(1~8, 푸른 밤하늘), midnight(9~12, 달과 성운이 있는 깊은 밤 — 후반 느낌, 2026-12-17 결정)
export type SkyScenery = 'sky' | 'midnight';

export type SkyShooterConfig = {
  scenery: SkyScenery;
  // 보스 전에 나오는 적 무리 수와 무리 사이 간격(초) (2026-12-18: 잡몹이 더 자주 나오게 간격 20% 줄임,
  // 1~3스테이지 보스 공격 간격도 줄임)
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
  // (2026-12-18: 3단계 공격이 생겨 보스 체력 1.3배, 적 총알 속도 5% 올림. 공격 단계 유지로 보스 체력 다시 1.3배)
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
    // 보스가 자리를 잡은 뒤 at초에 중간 보스 count마리가 더 나온다. null이면 안 나옴 (8스테이지 1마리, 12스테이지 2마리)
    bossElites: { at: number; count: number } | null;
    // 보스 그림을 따로 쓸 때 (4~7스테이지). 없으면 보스 종류의 그림
    sprite?: StageBossSprite;
  };
};

// 하트 3개는 그대로 두고 3번 맞으면 실패. 별은 맞은 횟수 대신 점수로 매긴다 (scoring.ts)
// 별 기준: 기본 점수 대비 비율 (공통 규칙은 ../score-stars.ts)
export const SKY_SHOOTER_MAX_STARS = SCORE_MAX_STARS;

// 개발 확인용: true면 개발 중(Expo Go)에만 모든 스테이지가 열린다 (__DEV__는 출시 빌드에서 false).
// 2026-12-18: 공격 단계·필살기·난이도 조정 확인을 위해 다시 켬. 확인이 끝나면 false로
export const DEV_UNLOCK_ALL_STAGES = __DEV__ && true;

export type SkyShooterStage = StageDefinition<SkyShooterConfig, ScoreStars>;

// 9스테이지부터 나오는 적 (방패기·기뢰 추가)
const LATE_KINDS: readonly EnemyKind[] = ['scout', 'zigzag', 'diver', 'gunner', 'sniper', 'shield', 'mine'];

// 스테이지 8개 (2026-12-15 결정): 1~3에서 보스 3종을 한 번씩, 4~7에서 더 강하게 다시, 8은 최종 보스(요새).
// 2스테이지부터 중간 보스가 무리 사이에 나오고(뒤로 갈수록 2~3마리 함께), 보스전에 부하가 나온다. 뒤로 갈수록 적 종류가 늘고(돌진기 3, 포대기 4, 저격기 5부터) 무리가 많고 빠르고 자주 쏜다.
// 적 배치는 스테이지 id를 시드로 만들어 같은 스테이지는 늘 같다.
// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다.
export const SKY_SHOOTER_STAGES: readonly SkyShooterStage[] = [
  {
    id: 'sky-1',
    config: {
      scenery: 'sky',
      elites: [],
      waveCount: 12, waveGap: 1.9, kinds: ['scout', 'zigzag'], enemySpeed: 1,
      enemyFireInterval: 1.9, enemyBulletSpeed: 220,
      boss: {
        kind: 'cannon', hp: 105, fireInterval: 1.2, bulletSpeed: 210,
        minions: null,
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-2',
    config: {
      scenery: 'sky',
      elites: [1],
      waveCount: 13, waveGap: 1.85, kinds: ['scout', 'zigzag'], enemySpeed: 1.05,
      enemyFireInterval: 1.75, enemyBulletSpeed: 230,
      boss: {
        kind: 'spinner', hp: 135, fireInterval: 1.6, bulletSpeed: 180,
        minions: { kinds: ['scout'], interval: 5.5 },
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-3',
    config: {
      scenery: 'sky',
      elites: [1],
      waveCount: 14, waveGap: 1.75, kinds: ['scout', 'zigzag', 'diver'], enemySpeed: 1.1,
      enemyFireInterval: 1.6, enemyBulletSpeed: 240,
      boss: {
        kind: 'twin', hp: 170, fireInterval: 1.05, bulletSpeed: 225,
        minions: { kinds: ['scout', 'zigzag'], interval: 5 },
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-4',
    config: {
      scenery: 'sky',
      elites: [2],
      waveCount: 15, waveGap: 1.7, kinds: ['scout', 'zigzag', 'diver', 'gunner'], enemySpeed: 1.12,
      enemyFireInterval: 1.5, enemyBulletSpeed: 250,
      boss: {
        kind: 'cannon', hp: 200, sprite: 'boss-stage4', fireInterval: 1.05, bulletSpeed: 235,
        minions: { kinds: ['scout', 'zigzag', 'diver'], interval: 4.5 },
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-5',
    config: {
      scenery: 'sky',
      elites: [1, 2],
      waveCount: 16, waveGap: 1.7, kinds: ['scout', 'zigzag', 'diver', 'gunner', 'sniper'], enemySpeed: 1.15,
      enemyFireInterval: 1.4, enemyBulletSpeed: 260,
      boss: {
        kind: 'spinner', hp: 235, sprite: 'boss-stage5', fireInterval: 1.45, bulletSpeed: 195,
        minions: { kinds: ['scout', 'zigzag', 'diver'], interval: 4.2 },
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-6',
    config: {
      scenery: 'sky',
      elites: [2, 2],
      waveCount: 17, waveGap: 1.6, kinds: ['scout', 'zigzag', 'diver', 'gunner', 'sniper'], enemySpeed: 1.2,
      enemyFireInterval: 1.3, enemyBulletSpeed: 275,
      boss: {
        kind: 'twin', hp: 275, sprite: 'boss-stage6', fireInterval: 1.0, bulletSpeed: 250,
        minions: { kinds: ['scout', 'zigzag', 'diver', 'sniper'], interval: 4 },
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-7',
    config: {
      scenery: 'sky',
      elites: [2, 3],
      waveCount: 18, waveGap: 1.55, kinds: ['scout', 'zigzag', 'diver', 'gunner', 'sniper'], enemySpeed: 1.25,
      enemyFireInterval: 1.2, enemyBulletSpeed: 285,
      boss: {
        kind: 'spinner', hp: 305, sprite: 'boss-stage7', fireInterval: 1.3, bulletSpeed: 210,
        minions: { kinds: ['scout', 'zigzag', 'diver', 'sniper'], interval: 3.6 },
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-8',
    config: {
      scenery: 'sky',
      elites: [3, 3],
      waveCount: 20, waveGap: 1.5, kinds: ['scout', 'zigzag', 'diver', 'gunner', 'sniper'], enemySpeed: 1.3,
      enemyFireInterval: 1.1, enemyBulletSpeed: 295,
      boss: {
        kind: 'fortress', hp: 440, fireInterval: 1.1, bulletSpeed: 240,
        minions: { kinds: ['scout', 'zigzag', 'diver', 'sniper'], interval: 3.2 },
        bossElites: { at: 5, count: 1 },
      },
    },
    stars: SCORE_STARS,
  },
  // 9~12 (2026-12-17 결정): 1~8 난이도는 그대로 두고 단계마다 5% 안팎씩 더 어렵게. 방패기·기뢰가 나오고 배경은 깊은 밤.
  // 보스는 새 보스(9 레이저형, 10 모함형, 11 분열형, 12 최종 요새 강화판)를 만들기 전까지 기존 보스 강화판을 임시로 쓴다.
  {
    id: 'sky-9',
    config: {
      scenery: 'midnight',
      elites: [3, 3],
      waveCount: 20, waveGap: 1.5, kinds: LATE_KINDS, enemySpeed: 1.32,
      enemyFireInterval: 1.05, enemyBulletSpeed: 300,
      boss: {
        kind: 'laser', hp: 340, fireInterval: 0.9, bulletSpeed: 250,
        minions: { kinds: ['scout', 'zigzag', 'diver', 'sniper'], interval: 3.2 },
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-10',
    config: {
      scenery: 'midnight',
      elites: [3, 3],
      waveCount: 21, waveGap: 1.5, kinds: LATE_KINDS, enemySpeed: 1.35,
      enemyFireInterval: 1.0, enemyBulletSpeed: 305,
      boss: {
        // 모함형: 포대 2개(각 30) + 몸체 150. 격납고에서 부하를 직접 내보내므로 보스전 부하는 드물게
        kind: 'carrier', hp: 255, fireInterval: 0.95, bulletSpeed: 255,
        minions: { kinds: ['zigzag', 'sniper', 'shield'], interval: 5.0 },
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-11',
    config: {
      scenery: 'midnight',
      elites: [3, 3],
      waveCount: 21, waveGap: 1.45, kinds: LATE_KINDS, enemySpeed: 1.37,
      enemyFireInterval: 0.95, enemyBulletSpeed: 310,
      boss: {
        // 분열형: 체력 절반에서 둘로 갈라진다 (조각을 맞혀도 이 체력이 준다)
        kind: 'splitter', hp: 340, fireInterval: 1.0, bulletSpeed: 235,
        minions: { kinds: ['scout', 'zigzag', 'diver', 'sniper', 'shield', 'mine'], interval: 2.9 },
        bossElites: null,
      },
    },
    stars: SCORE_STARS,
  },
  {
    id: 'sky-12',
    config: {
      scenery: 'midnight',
      elites: [3, 3],
      waveCount: 22, waveGap: 1.45, kinds: LATE_KINDS, enemySpeed: 1.4,
      enemyFireInterval: 0.9, enemyBulletSpeed: 315,
      boss: {
        // 최종 요새 강화판: 4단계(체력을 4등분), 마지막 단계에 레이저
        kind: 'citadel', hp: 540, fireInterval: 1.0, bulletSpeed: 250,
        minions: { kinds: ['scout', 'zigzag', 'diver', 'sniper', 'shield', 'mine'], interval: 2.8 },
        bossElites: { at: 5, count: 2 },
      },
    },
    stars: SCORE_STARS,
  },
];

export function findSkyShooterStage(stageId: string): SkyShooterStage {
  return SKY_SHOOTER_STAGES.find((stage) => stage.id === stageId) ?? SKY_SHOOTER_STAGES[0];
}
