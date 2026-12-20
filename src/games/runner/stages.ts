import { SCORE_MAX_STARS, SCORE_STARS, type ScoreStars } from '../score-stars';
import type { StageDefinition } from '../stages';
import type { TerrainOptions } from './feature-shared';
import type { ObstacleKind } from './physics';
import type { CloudSpringOptions } from './feature-cloud-springs';
import type { SpringSectionOptions } from './feature-springs';
import type { SectionOptions } from './sky-section';

// 게임 id (catalog.ts와 같음). 진행 기록 저장 키로 쓴다.
export const RUNNER_GAME_ID = 'runner';

// 구간 배경 (2026-12-17 결정, 2026-12-20 12스테이지로): 1~4 낮 숲, 5~8 노을, 9~12 밤 (눈 덮인 산은 지금 안 씀)
export type RunnerTheme = 'day' | 'sunset' | 'night' | 'snow';

export type RunnerConfig = {
  // 시작 속도 (초당 세계 단위)와 결승선까지 빨라지는 비율 (0.1 = 10%)
  speed: number;
  ramp: number;
  // 결승선까지 걸리는 시간(초). 코스 길이는 pace.ts에서 계산
  seconds: number;
  // 이 코스에 나오는 장애물 종류
  kinds: readonly ObstacleKind[];
  // 장애물(묶음) 사이 쉬는 시간(초). 앞 장애물을 피하고 다음 동작을 시작할 때까지. 이 범위에서 무작위
  gap: { min: number; max: number };
  // 붙어서 나오는 조합 패턴(patterns.ts)이 나올 확률과 조합 안 쉬는 시간(초)
  combo: { chance: number; gap: number };
  // 하늘 동전 변칙 (2026-12-17 추가): 묶음 앞에 장애물 없는 하늘 동전이 나올 확률, 그중 2단 점프 길인 비율,
  // 한 번 점프로 넘는 장애물의 동전을 2단 점프 높이로 올릴 확률
  sky: { chance: number; doubleShare: number; high: number };
  // 구름 점프 구간 (sky-section.ts): 코스 안 구간 수, 구름 수, 물고기·움직이는 구름·무너지는 구름 확률
  sections: {
    count: number;
    springs: { count: number } & SpringSectionOptions;
    cloudSprings: { count: number } & CloudSpringOptions;
  } & SectionOptions;
  // 높낮이 지형 (feature-shared.ts): 계단·비탈 확률, 돌덩이, 돌기둥 구간
  terrain: TerrainOptions;
  theme: RunnerTheme;
};

// 별 기준 (2026-12-17 결정): 하트 3개로 3번 부딪히면 실패. 별은 동전 점수로 5개까지 (../score-stars.ts, scoring.ts)
export const RUNNER_MAX_STARS = SCORE_MAX_STARS;

export type RunnerStage = StageDefinition<RunnerConfig, ScoreStars>;

// 개발 확인용: true로 바꾸면 개발 중(Expo Go)에만 모든 코스를 연다 (__DEV__는 출시 빌드에서 false)
export const DEV_UNLOCK_ALL_STAGES = __DEV__ && true;

// 장애물 종류 묶음 (구간마다 새 장애물이 하나씩 늘어난다)
const DAY_1: readonly ObstacleKind[] = ['crate'];
const DAY_2: readonly ObstacleKind[] = [...DAY_1, 'wide'];
const DAY_3: readonly ObstacleKind[] = [...DAY_2, 'boulder'];
const DAY_4: readonly ObstacleKind[] = [...DAY_3, 'birdHigh', 'spring'];
const SUNSET_1: readonly ObstacleKind[] = [...DAY_4];
const SUNSET_2: readonly ObstacleKind[] = [...SUNSET_1, 'pit'];
const SUNSET_3: readonly ObstacleKind[] = [...SUNSET_2];
const NIGHT_1: readonly ObstacleKind[] = [...SUNSET_3, 'barrel'];
const NIGHT_2: readonly ObstacleKind[] = [...NIGHT_1, 'spikes'];
const NIGHT_3: readonly ObstacleKind[] = [...NIGHT_2];

type CourseRow = [
  speed: number,
  seconds: number,
  kinds: readonly ObstacleKind[],
  gapMin: number,
  gapMax: number,
  comboChance: number,
  comboGap: number,
  skyChance: number,
  skyDoubleShare: number,
  highCoins: number,
  theme: RunnerTheme,
];

// 스테이지 12개 (2026-12-20 18-5f 러너 개편 2: 16 → 12, "갈수록 어려워지는 게임이라 16이면 길다"는 사용자 결정).
// 3구간 4스테이지씩(낮 숲 → 노을 → 밤), 구간 끝(4·8·12)은 보스 방. 예전 16코스 표에서 고르게 12줄을 골라
// 어려움이 이어지게 하고, 적(enemy-plan.ts)이 함께 나와서 장애물 사이 쉬는 시간은 0.06초 늘렸다.
// 코스 길이 25초 → 47초(코스 속도 기준, 실제 걷기는 0.85배라 더 걸림), 코스 안에서 결승선까지 10% 빨라진다.
// 앞 스테이지를 깨야 다음이 열린다. 배치는 스테이지 id를 시드로 만들어 같은 스테이지는 늘 같다.
// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다 (예전 13~16 기록은 쓰지 않음).
const COURSE_ROWS: readonly CourseRow[] = [
  //  속도, 초, 장애물, 쉬는 시간, 조합 확률·조합 안 쉬는 시간, 하늘 동전 확률·2단 비율(안 씀), 높은 동전(안 씀), 배경
  [270, 25, DAY_1, 0.38, 0.65, 0.45, 0.25, 0.4, 0.2, 0.25, 'day'],
  [285, 27, DAY_2, 0.35, 0.61, 0.5, 0.24, 0.41, 0.25, 0.28, 'day'],
  [300, 29, DAY_3, 0.31, 0.52, 0.61, 0.2, 0.44, 0.35, 0.32, 'day'],
  [310, 31, DAY_4, 0.28, 0.48, 0.66, 0.19, 0.45, 0.4, 0.35, 'day'],
  [325, 33, SUNSET_1, 0.27, 0.45, 0.67, 0.18, 0.47, 0.4, 0.35, 'sunset'],
  [340, 35, SUNSET_2, 0.24, 0.39, 0.72, 0.15, 0.49, 0.45, 0.4, 'sunset'],
  [350, 37, SUNSET_3, 0.23, 0.37, 0.78, 0.14, 0.51, 0.5, 0.4, 'sunset'],
  [360, 39, SUNSET_3, 0.21, 0.33, 0.83, 0.13, 0.53, 0.5, 0.43, 'sunset'],
  [370, 41, NIGHT_1, 0.2, 0.3, 0.84, 0.12, 0.55, 0.55, 0.45, 'night'],
  [380, 43, NIGHT_2, 0.19, 0.28, 0.89, 0.11, 0.56, 0.55, 0.45, 'night'],
  [390, 45, NIGHT_3, 0.17, 0.25, 0.9, 0.1, 0.59, 0.6, 0.48, 'night'],
  [400, 47, NIGHT_3, 0.16, 0.23, 0.9, 0.08, 0.6, 0.6, 0.5, 'night'],
];

// 구름 점프 구간 (2026-12-17 결정: 3코스부터, 물고기는 5코스부터, 물에 빠지면 바로 실패).
// 같은 날 돌기둥 구간이 생겨 구름 구간 수는 줄였다 (땅 위 장애물 자리를 남기려고)
type SectionRow = [count: number, cloudsMin: number, cloudsMax: number, fish: number, moving: number, crumble: number];
const SECTION_ROWS: readonly SectionRow[] = [
  //  구간 수, 구름 수(구간 하나를 짧게: 최대 3~4개), 물고기, 움직이는 구름, 무너지는 구름
  [0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0],
  [1, 2, 3, 0, 0.15, 0],
  [1, 2, 3, 0.3, 0.15, 0.15],
  [1, 2, 3, 0.3, 0.2, 0.25],
  [2, 2, 3, 0.35, 0.25, 0.3],
  [2, 3, 3, 0.4, 0.3, 0.3],
  [2, 3, 4, 0.4, 0.3, 0.3],
  [2, 3, 4, 0.4, 0.3, 0.35],
  [2, 3, 4, 0.45, 0.35, 0.35],
  [3, 3, 4, 0.45, 0.35, 0.35],
  [3, 3, 4, 0.5, 0.35, 0.35],
];

// 높낮이 지형 (2026-12-17 결정: 1코스부터 모두, 턱에 부딪히면 하트 1개 잃고 턱 위로, 오르막 느리게·내리막 빠르게,
// 화면이 위아래로 따라감). 뒤로 갈수록 자주, 계단 칸이 많고 높은 턱(2단 점프)이 늘어난다
type TerrainRow = [
  steps: number,
  slopes: number,
  stairs: number,
  tallShare: number,
  boulder: number,
  pillars: number,
  pillarsMin: number,
  pillarsMax: number,
  ledge: number,
];
const TERRAIN_ROWS: readonly TerrainRow[] = [
  //  계단 확률, 비탈 확률(2026-12-17 40% 줄이고 장애물로 채움), 계단 최대 칸, 높은 턱 비율, 돌덩이, 흙기둥 구간 수, 흙기둥 수(최대 4개), 흙섬 발판 비율
  [0.09, 0.084, 1, 0, 0.3, 1, 2, 2, 0],
  [0.096, 0.09, 2, 0, 0.35, 1, 2, 3, 0],
  [0.102, 0.096, 2, 0.15, 0.4, 1, 2, 3, 0.15],
  [0.108, 0.096, 3, 0.2, 0.45, 1, 2, 3, 0.2],
  [0.108, 0.102, 3, 0.2, 0.45, 1, 2, 3, 0.2],
  [0.12, 0.108, 3, 0.25, 0.5, 1, 3, 3, 0.25],
  [0.12, 0.108, 3, 0.3, 0.5, 2, 3, 3, 0.25],
  [0.132, 0.114, 3, 0.3, 0.55, 2, 3, 4, 0.3],
  [0.132, 0.12, 3, 0.35, 0.55, 2, 3, 4, 0.3],
  [0.138, 0.12, 3, 0.35, 0.6, 2, 3, 4, 0.3],
  [0.144, 0.126, 3, 0.4, 0.6, 2, 3, 4, 0.35],
  [0.15, 0.132, 3, 0.4, 0.6, 2, 3, 4, 0.35],
];

function terrainOptions(
  [steps, slopes, stairs, tallShare, boulder, pillars, pillarsMin, pillarsMax, ledge]: TerrainRow,
  index: number
): TerrainOptions {
  return {
    // 2026-12-19: 2단 점프가 없어져 높은 턱(tallShare)은 쓰지 않는다
    steps, slopes, stairs, tallShare: tallShare * 0, boulder, pillars, pillarCount: { min: pillarsMin, max: pillarsMax }, ledge,
    window: jumpWindow(index),
  };
}

const SPEED_RAMP = 0.1;

// 구름·흙기둥을 뛰는 타이밍 여유: 1스테이지 100% → 12스테이지 60% (구간이 짧아진 만큼 뒤 코스는 더 빠듯하게)
function jumpWindow(index: number): number {
  return 1 - (0.4 * index) / (COURSE_ROWS.length - 1);
}

function sectionOptions([count, cloudsMin, cloudsMax, fish, moving, crumble]: SectionRow, index: number) {
  // 2026-12-19: 물고기는 2단 점프로만 넘을 수 있어서 뺀다
  // 2026-12-20 18-5d: 4스테이지부터 움직이는 구름의 절반은 좌우로, 6스테이지부터 하마 (12스테이지 기준)
  const slide = index >= 3 ? 0.5 : 0;
  const hippo = index >= 5 ? 0.3 : 0;
  // 2026-12-21 스프링 물길 구간: 5스테이지부터 한 번 (발판 3~5개, 뒤 스테이지일수록 많게)
  const springs = { count: index >= 4 ? 1 : 0, pads: { min: 3, max: index >= 8 ? 5 : 4 } };
  // 2026-12-21 구름·스프링 하늘길: 6스테이지부터 한 번 (발판 4~6개)
  const cloudSprings = { count: index >= 5 ? 1 : 0, steps: { min: 4, max: index >= 8 ? 6 : 5 } };
  return { count, clouds: { min: cloudsMin, max: cloudsMax }, fish: fish * 0, moving, crumble, slide, hippo, window: jumpWindow(index), springs, cloudSprings };
}

// 가로 화면 난이도 (2026-12-21 사용자 요청 "넓어지니 쉽다", 장애물·구덩이 더 촘촘히): 쉬는 시간을 줄이고 빈 하늘 과일 구간을 줄인다
const GAP_SCALE = 0.85;
// 하늘 과일 구간(장애물 없는 3~4초 빈 땅)이 나올 확률에 곱한다. 장애물이 코스 전체 약 97 → 150개
const SKY_CHANCE_SCALE = 0.3;

export const RUNNER_STAGES: readonly RunnerStage[] = COURSE_ROWS.map(
  ([speed, seconds, kinds, gapMin, gapMax, comboChance, comboGap, skyChance, skyDoubleShare, highCoins, theme], index) => ({
    id: `course-${index + 1}`,
    config: {
      speed,
      ramp: SPEED_RAMP,
      seconds,
      kinds,
      gap: { min: gapMin * GAP_SCALE, max: gapMax * GAP_SCALE },
      combo: { chance: comboChance, gap: comboGap },
      // 2026-12-19: 2단 점프 길과 높은 딸기는 뺀다
      sky: { chance: skyChance * SKY_CHANCE_SCALE, doubleShare: skyDoubleShare * 0, high: highCoins * 0 },
      sections: sectionOptions(SECTION_ROWS[index], index),
      terrain: terrainOptions(TERRAIN_ROWS[index], index),
      theme,
    },
    stars: SCORE_STARS,
  })
);

export function findRunnerStage(stageId: string): RunnerStage {
  return RUNNER_STAGES.find((stage) => stage.id === stageId) ?? RUNNER_STAGES[0];
}
