import type { MessageKey } from '@/i18n';

import { SCORE_MAX_STARS, SCORE_STARS, type ScoreStars } from '../score-stars';
import type { StageDefinition } from '../stages';
import type { JungleLevel } from './level';
import { LEVEL_1 } from './levels/level-1';
import { LEVEL_2 } from './levels/level-2';
import { LEVEL_3 } from './levels/level-3';
import { LEVEL_4 } from './levels/level-4';
import { LEVEL_5 } from './levels/level-5';
import { LEVEL_6 } from './levels/level-6';
import { LEVEL_7 } from './levels/level-7';
import { LEVEL_8 } from './levels/level-8';
import { LEVEL_9 } from './levels/level-9';
import { LEVEL_10 } from './levels/level-10';
import { LEVEL_11 } from './levels/level-11';
import { LEVEL_12 } from './levels/level-12';
import { LEVEL_13 } from './levels/level-13';
import { LEVEL_14 } from './levels/level-14';
import { LEVEL_15 } from './levels/level-15';
import { LEVEL_16 } from './levels/level-16';
import { LEVEL_17 } from './levels/level-17';
import { LEVEL_18 } from './levels/level-18';
import { LEVEL_19 } from './levels/level-19';
import { LEVEL_20 } from './levels/level-20';
import type { JungleSpriteName } from './sprites';
import { JUNGLE_WORLDS, STAGES_PER_WORLD, type JungleWorldId } from './worlds';

// 게임 id (catalog.ts와 같음). 진행 기록 저장 키로 쓴다
export const JUNGLE_GAME_ID = 'jungle';

// 스테이지 20칸 = 4월드 × 5 (2026-12-26). level이 null이면 아직 못 들어간다 (🔜).
// face: 깬 자리에 나타나는 대표 몹 그림, nameKey: 지도 위에 보일 코스 이름
export type JungleConfig = {
  level: JungleLevel | null;
  world: JungleWorldId;
  // 월드 안 자리 (0~4, 4는 보스)
  slot: number;
  face: JungleSpriteName;
  nameKey: MessageKey;
};
export type JungleStage = StageDefinition<JungleConfig, ScoreStars>;

export const JUNGLE_MAX_STARS = SCORE_MAX_STARS;

// 개발 확인용: true면 개발 중(Expo Go)에만 모든 스테이지를 연다 (__DEV__는 출시 빌드에서 false)
export const DEV_UNLOCK_ALL_STAGES = __DEV__ && true;

// 정글 월드(19-3c1)·동굴 월드(19-3c2)·폭포 월드(19-3c3)·눈 덮인 산 월드(19-3c4) 코스 20개
const LEVELS: readonly (JungleLevel | null)[] = [
  LEVEL_1,
  LEVEL_2,
  LEVEL_3,
  LEVEL_4,
  LEVEL_5,
  LEVEL_6,
  LEVEL_7,
  LEVEL_8,
  LEVEL_9,
  LEVEL_10,
  LEVEL_11,
  LEVEL_12,
  LEVEL_13,
  LEVEL_14,
  LEVEL_15,
  LEVEL_16,
  LEVEL_17,
  LEVEL_18,
  LEVEL_19,
  LEVEL_20,
];

// 월드별 대표 몹 (그 코스에 실제로 나오는 몹, 5번째는 보스)
const FACES: Record<JungleWorldId, readonly JungleSpriteName[]> = {
  jungle: ['mole-idle', 'beetle-idle', 'frog-idle', 'parrot-fly1', 'boss-mole-idle'],
  cave: ['bat-fly1', 'pangolin-idle', 'mole-idle', 'bat-hang', 'boss-bat-fly2'],
  waterfall: ['turtle-idle', 'frog-idle', 'parrot-fly1', 'wasp-fly1', 'boss-turtle-idle'],
  snow: ['beetle-idle', 'mole-idle', 'frog-idle', 'wasp-fly1', 'boss-queen-fly1'],
};

export const JUNGLE_STAGES: readonly JungleStage[] = JUNGLE_WORLDS.flatMap((world, worldIndex) =>
  Array.from({ length: STAGES_PER_WORLD }, (_, slot) => {
    const index = worldIndex * STAGES_PER_WORLD + slot;
    return {
      id: `jungle-${index + 1}`,
      config: {
        level: LEVELS[index] ?? null,
        world: world.id,
        slot,
        face: FACES[world.id][slot],
        // 아직 안 만든 코스는 이름 대신 "곧 열려요"
        nameKey: (LEVELS[index] ? `jungle.course.${index + 1}` : 'jungle.courseSoon') as MessageKey,
      },
      stars: SCORE_STARS,
    };
  })
);

// 스테이지가 몇 번째 월드에 있는지 (0부터)
export function worldIndexOf(stage: JungleStage): number {
  return JUNGLE_WORLDS.findIndex((world) => world.id === stage.config.world);
}

// 월드의 스테이지 5칸
export function stagesOfWorld(worldIndex: number): readonly JungleStage[] {
  return JUNGLE_STAGES.slice(worldIndex * STAGES_PER_WORLD, (worldIndex + 1) * STAGES_PER_WORLD);
}

export function findJungleStage(stageId: string): JungleStage {
  return JUNGLE_STAGES.find((stage) => stage.id === stageId) ?? JUNGLE_STAGES[0];
}

// 들어갈 수 있는 (코스를 만든) 스테이지인지
export function isStageBuilt(stage: JungleStage): boolean {
  return stage.config.level !== null;
}

// 전체 몇 번째 스테이지인지 (1부터)
export function getStageNumberOf(stage: JungleStage): number {
  return JUNGLE_STAGES.indexOf(stage) + 1;
}
