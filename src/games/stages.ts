// 스테이지가 있는 게임(짝 맞추기, 불 끄기 등)이 함께 쓰는 스테이지 타입과 별 계산

// 클리어하면 별 1~3개 (비행기 슈팅은 1~5개, 2026-12-16 결정)
export type StarCount = 1 | 2 | 3 | 4 | 5;
// 보통 게임의 별 최대 개수
export const DEFAULT_MAX_STARS = 3;

/**
 * 별 기준. 모든 게임에서 값이 작을수록 좋은 기록이다
 * (짝 맞추기: 시도 횟수, 불 끄기: 누른 횟수, 러너: 부딪힌 횟수).
 */
export type StarThresholds = {
  // 이 값 이하이면 별 3개
  threeStars: number;
  // 이 값 이하이면 별 2개, 넘으면 별 1개
  twoStars: number;
};

/**
 * 스테이지 하나의 정의. config는 게임마다 다르다
 * (예: 짝 맞추기는 판 크기, 불 끄기는 판 크기와 처음 켜진 칸).
 * stars는 보통 StarThresholds이고, 별을 다르게 매기는 게임은 자기 기준 타입을 쓴다 (비행기 슈팅: 점수 비율).
 */
export type StageDefinition<TConfig, TStars = StarThresholds> = {
  // 게임 안에서 고유한 id. 진행 기록 저장에 쓰이므로 정한 뒤에는 바꾸지 않는다.
  id: string;
  config: TConfig;
  stars: TStars;
};

// 별 기준 종류와 상관없이 스테이지 순서만 쓰는 함수용
type AnyStage<T> = StageDefinition<T, unknown>;

// 스테이지 클리어 기록
export type StageResult = {
  stageId: string;
  stars: StarCount;
  // 별 계산에 쓴 기록 값 (보통 작을수록 좋음, 비행기 슈팅 점수는 클수록 좋음)
  score: number;
};

export function calculateStars(score: number, thresholds: StarThresholds): StarCount {
  if (score <= thresholds.threeStars) return 3;
  if (score <= thresholds.twoStars) return 2;
  return 1;
}

// 새 기록이 이전 기록보다 좋은지: 별이 더 많거나, 별이 같으면 값이 더 좋을 때 (보통 작을수록, higherIsBetter면 클수록)
export function isBetterResult(
  next: StageResult,
  previous: StageResult | undefined,
  higherIsBetter = false
): boolean {
  if (!previous) return true;
  if (next.stars !== previous.stars) return next.stars > previous.stars;
  return higherIsBetter ? next.score > previous.score : next.score < previous.score;
}

// 화면에 표시할 스테이지 번호 (1부터). 없는 스테이지면 null.
export function getStageNumber<T>(stages: readonly AnyStage<T>[], stageId: string): number | null {
  const index = stages.findIndex((stage) => stage.id === stageId);
  return index === -1 ? null : index + 1;
}

// 다음 스테이지. 마지막 스테이지거나 없는 스테이지면 null.
export function getNextStage<T>(
  stages: readonly AnyStage<T>[],
  stageId: string
): AnyStage<T> | null {
  const index = stages.findIndex((stage) => stage.id === stageId);
  if (index === -1) return null;
  return stages[index + 1] ?? null;
}

// 클리어한 스테이지 id 모음 (Set, 또는 스테이지 id를 키로 쓰는 기록 Map)
export type ClearedStages = { has: (stageId: string) => boolean };

// 별을 minStars개 넘게 받은 스테이지만 "깬 것"으로 본다 (로드 레이서: 3위 안 = 별 3개 이상이어야 다음 코스, 2026-12-18 결정)
export function passedStages(
  results: { get: (stageId: string) => { stars: number } | undefined },
  minStars: number
): ClearedStages {
  return { has: (stageId) => (results.get(stageId)?.stars ?? 0) >= minStars };
}

// 스테이지는 차례대로 연다: 첫 스테이지는 항상 열림, 나머지는 바로 앞 스테이지를 깨야 열림
export function isStageUnlocked<T>(
  stages: readonly AnyStage<T>[],
  clearedStageIds: ClearedStages,
  stageId: string
): boolean {
  const index = stages.findIndex((stage) => stage.id === stageId);
  if (index <= 0) return index === 0;
  return clearedStageIds.has(stages[index - 1].id);
}

// 게임을 열었을 때 시작할 스테이지: 아직 못 깬 첫 스테이지 (다 깼으면 마지막)
export function getStartStage<T>(
  stages: readonly AnyStage<T>[],
  clearedStageIds: ClearedStages
): AnyStage<T> {
  return stages.find((stage) => !clearedStageIds.has(stage.id)) ?? stages[stages.length - 1];
}

// 모은 별 합계와 최대 개수 (스테이지마다 최고 기록의 별만 센다)
export function getStarTotals<T>(
  stages: readonly AnyStage<T>[],
  bestResults: ReadonlyMap<string, StageResult>,
  maxStars = DEFAULT_MAX_STARS
): { earned: number; max: number } {
  const earned = stages.reduce((sum, stage) => sum + (bestResults.get(stage.id)?.stars ?? 0), 0);
  return { earned, max: stages.length * maxStars };
}

/**
 * 스테이지 목록이 올바른지 검사하고 문제 목록을 돌려준다 (비어 있으면 정상).
 * 게임마다 스테이지를 추가할 때 테스트에서 확인하는 용도.
 */
export function validateStages<T>(stages: readonly StageDefinition<T>[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const stage of stages) {
    if (seen.has(stage.id)) problems.push(`중복된 스테이지 id: ${stage.id}`);
    seen.add(stage.id);
    const { threeStars, twoStars } = stage.stars;
    // 0은 허용한다 (러너·슈팅: 한 번도 안 부딪히면 별 3개)
    if (!(threeStars >= 0 && threeStars <= twoStars)) {
      problems.push(`별 기준이 잘못됨 (${stage.id}): 0 <= 별3(${threeStars}) <= 별2(${twoStars}) 이어야 함`);
    }
  }
  return problems;
}
