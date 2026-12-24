import { SCORE_MAX_STARS, SCORE_STARS, type ScoreStars } from '../score-stars';
import type { StageDefinition } from '../stages';
import type { JungleLevel } from './level';
import { LEVEL_1 } from './levels/level-1';
import { LEVEL_2 } from './levels/level-2';
import { LEVEL_3 } from './levels/level-3';

// 게임 id (catalog.ts와 같음). 진행 기록 저장 키로 쓴다
export const JUNGLE_GAME_ID = 'jungle';

// 스테이지 12칸 (19-3a: 1~3만 만들었고 4~12는 19-3c에서 채운다). level이 null이면 아직 못 들어간다
export type JungleConfig = { level: JungleLevel | null };
export type JungleStage = StageDefinition<JungleConfig, ScoreStars>;

export const JUNGLE_MAX_STARS = SCORE_MAX_STARS;

// 개발 확인용: true면 개발 중(Expo Go)에만 모든 스테이지를 연다 (__DEV__는 출시 빌드에서 false)
export const DEV_UNLOCK_ALL_STAGES = __DEV__ && true;

const LEVELS: readonly (JungleLevel | null)[] = [LEVEL_1, LEVEL_2, LEVEL_3, null, null, null, null, null, null, null, null, null];

export const JUNGLE_STAGES: readonly JungleStage[] = LEVELS.map((level, index) => ({
  id: `jungle-${index + 1}`,
  config: { level },
  stars: SCORE_STARS,
}));

export function findJungleStage(stageId: string): JungleStage {
  return JUNGLE_STAGES.find((stage) => stage.id === stageId) ?? JUNGLE_STAGES[0];
}

// 들어갈 수 있는 (코스를 만든) 스테이지인지
export function isStageBuilt(stage: JungleStage): boolean {
  return stage.config.level !== null;
}
