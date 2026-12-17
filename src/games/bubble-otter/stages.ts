import { SCORE_MAX_STARS, SCORE_STARS, type ScoreStars } from '../score-stars';
import type { StageDefinition } from '../stages';
import type { BossConfig } from './boss';
import type { EnemySpawn } from './enemies';
import * as maps from './levels';
import type { LevelMap } from './levels';
import type { BubbleTheme } from './themes';

// 버블 해달 스테이지 20개: 해변 1~5, 동굴 6~10, 산호초 11~15, 폭풍 바다 16~20. 구간 끝(5·10·15·20)은 보스.
// 구간마다 새 적이 하나씩 나오고(동굴 복어, 산호초 돌진 물고기, 폭풍 바다 갈매기), 적 전체 빠르기도 오른다
export const BUBBLE_OTTER_GAME_ID = 'bubble-otter';

export type BubbleConfig = {
  map: LevelMap;
  theme: BubbleTheme;
  // 적 전체 빠르기 배율 (해변 1, 동굴 1.1, 산호초 1.2, 폭풍 바다 1.3)
  enemySpeed: number;
  enemies: readonly EnemySpawn[];
  // 보스 판이면 보스 설정 (보스 판에는 물살 경고가 없다)
  boss?: BossConfig;
};

export type BubbleOtterStage = StageDefinition<BubbleConfig, ScoreStars>;

// 개발 중 확인용: true면 앞 스테이지를 안 깨도 모든 스테이지를 고를 수 있다 (출시 빌드에서는 늘 꺼짐).
// 등급 잠금(무료 맛보기)은 그대로 적용된다
export const DEV_UNLOCK_ALL_STAGES = __DEV__ && false;

// 별은 다른 액션 게임과 같은 점수 비율 (../score-stars.ts)
export const BUBBLE_OTTER_MAX_STARS = SCORE_MAX_STARS;

const crab = (column: number, row: number): EnemySpawn => ({ kind: 'crab', column, row });
const jelly = (column: number, row: number): EnemySpawn => ({ kind: 'jelly', column, row });
const puffer = (column: number, row: number): EnemySpawn => ({ kind: 'puffer', column, row });
const dart = (column: number, row: number): EnemySpawn => ({ kind: 'dart', column, row });
const gull = (column: number, row: number): EnemySpawn => ({ kind: 'gull', column, row });

const SPEED: Record<BubbleTheme, number> = { beach: 1, cave: 1.1, coral: 1.2, storm: 1.3 };

// 스테이지 하나: 구간, 판, 적 (또는 보스)
function stage(
  id: string,
  theme: BubbleTheme,
  map: LevelMap,
  enemies: readonly EnemySpawn[],
  boss?: BossConfig
): BubbleOtterStage {
  return { id, config: { map, theme, enemySpeed: SPEED[theme], enemies, boss }, stars: SCORE_STARS };
}

// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다
export const BUBBLE_OTTER_STAGES: readonly BubbleOtterStage[] = [
  // 해변: 꽃게로 가두고 잡기를 익히고, 3부터 해파리
  stage('bubble-1', 'beach', maps.BEACH_1, [crab(3, 13), crab(11, 13), crab(7, 9)]),
  stage('bubble-2', 'beach', maps.BEACH_2, [crab(3, 17), crab(10, 13), crab(4, 9), crab(9, 5)]),
  stage('bubble-3', 'beach', maps.BEACH_3, [crab(2, 17), crab(12, 17), crab(7, 13), jelly(7, 7)]),
  stage('bubble-4', 'beach', maps.BEACH_4, [crab(2, 17), crab(10, 17), crab(7, 13), crab(12, 9), jelly(4, 7), jelly(10, 11)]),
  // 5: 해변 보스 대왕 소라게
  stage('bubble-5', 'beach', maps.BEACH_BOSS, [], { kind: 'hermit', hp: 10 }),
  // 동굴: 복어 등장 (부풀면 방울에 안 갇힘)
  stage('bubble-6', 'cave', maps.CAVE_1, [crab(3, 9), crab(11, 9), crab(7, 13), crab(3, 17), puffer(7, 9)]),
  stage('bubble-7', 'cave', maps.CAVE_2, [crab(7, 5), crab(2, 9), crab(12, 9), puffer(7, 13), puffer(4, 17), jelly(10, 16)]),
  stage('bubble-8', 'cave', maps.CAVE_3, [crab(5, 4), crab(9, 4), crab(7, 12), crab(2, 16), puffer(3, 12), puffer(11, 12)]),
  stage('bubble-9', 'cave', maps.CAVE_4, [
    crab(2, 5),
    crab(12, 5),
    crab(7, 9),
    crab(7, 17),
    puffer(3, 13),
    puffer(11, 13),
    jelly(7, 15),
  ]),
  // 10: 동굴 보스 대왕 문어
  stage('bubble-10', 'cave', maps.CAVE_BOSS, [], { kind: 'octopus', hp: 14 }),
  // 산호초: 돌진 물고기 등장 (같은 높이 앞에 있으면 떨다가 돌진)
  stage('bubble-11', 'coral', maps.CORAL_1, [crab(4, 4), crab(10, 4), crab(2, 8), crab(12, 8), dart(4, 12), dart(10, 16)]),
  stage('bubble-12', 'coral', maps.CORAL_2, [
    crab(7, 5),
    crab(3, 9),
    crab(11, 9),
    crab(7, 13),
    dart(7, 13),
    dart(3, 17),
    puffer(11, 13),
  ]),
  stage('bubble-13', 'coral', maps.CORAL_3, [
    crab(11, 5),
    crab(7, 9),
    crab(3, 13),
    crab(9, 17),
    dart(5, 9),
    dart(10, 13),
    jelly(4, 19),
  ]),
  stage('bubble-14', 'coral', maps.CORAL_4, [
    crab(4, 4),
    crab(10, 4),
    crab(7, 8),
    dart(4, 12),
    dart(10, 8),
    dart(5, 21),
    puffer(7, 16),
  ]),
  // 15: 산호초 보스 대왕 가오리
  stage('bubble-15', 'coral', maps.CORAL_BOSS, [], { kind: 'manta', hp: 16 }),
  // 폭풍 바다: 갈매기 등장 (위에서 내리꽂음)
  stage('bubble-16', 'storm', maps.STORM_1, [crab(3, 5), crab(11, 5), crab(7, 9), crab(3, 13), crab(11, 13), gull(10, 4)]),
  stage('bubble-17', 'storm', maps.STORM_2, [
    crab(7, 4),
    crab(2, 8),
    crab(12, 8),
    crab(7, 12),
    gull(4, 3),
    dart(7, 16),
    puffer(10, 12),
  ]),
  stage('bubble-18', 'storm', maps.STORM_3, [
    crab(2, 5),
    crab(12, 5),
    crab(5, 9),
    crab(11, 13),
    gull(5, 4),
    gull(10, 4),
    jelly(7, 15),
    dart(4, 21),
  ]),
  stage('bubble-19', 'storm', maps.STORM_4, [
    crab(4, 4),
    crab(10, 4),
    crab(7, 8),
    crab(3, 12),
    crab(11, 12),
    gull(4, 3),
    gull(10, 3),
    dart(7, 21),
    puffer(3, 16),
  ]),
  // 20: 최종 보스 폭풍 고래
  stage('bubble-20', 'storm', maps.STORM_BOSS, [], { kind: 'whale', hp: 22 }),
];

export function findBubbleOtterStage(id: string): BubbleOtterStage {
  return BUBBLE_OTTER_STAGES.find((stage) => stage.id === id) ?? BUBBLE_OTTER_STAGES[0];
}
