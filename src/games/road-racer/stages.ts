import type { StageDefinition, StarCount } from '../stages';
import type { CourseSection } from './course';
import type { TrafficConfig } from './track-objects';

// 로드 레이서 코스 (SPEC "레이싱 기획"): 12코스 4구간(해안 도로·사막·눈길·네온 도시), 1~3 무료.
export const ROAD_RACER_GAME_ID = 'road-racer';

export type RacerTheme = 'coast' | 'desert' | 'snow' | 'neon';

export type RacerConfig = {
  theme: RacerTheme;
  sections: readonly CourseSection[];
  // 장애물·부스터 발판·캔의 양 (track-objects.ts)
  traffic: TrafficConfig;
  // AI 5대의 실력 (rivals.ts)
  rivals: readonly RivalSkill[];
};

// AI 실력: 최고 속도 배율(1 = 내 차와 같음), 옆으로 꺾는 빠르기, 1초에 실수할 확률, 1초에 캔을 쓸 확률
export type RivalSkill = {
  speed: number;
  steer: number;
  mistake: number;
  boost: number;
};

// 순위별 별 (SPEC): 1위 5, 2위 4, 3위 3, 4~5위 2, 6위 1. 순위는 18-4c에서 들어간다
export type RankStars = readonly StarCount[];
export const RANK_STARS: RankStars = [5, 4, 3, 2, 2, 1];
export const ROAD_RACER_MAX_STARS = 5;
// 다음 코스가 열리려면 3위 안 (= 별 3개 이상, 2026-12-18 사용자 결정)
export const QUALIFY_RANK = 3;
export const QUALIFY_STARS = 3;

export type RoadRacerStage = StageDefinition<RacerConfig, RankStars>;

// 개발 중 확인용: true면 앞 코스를 안 깨도 모든 코스를 고를 수 있다 (출시 빌드에서는 늘 꺼짐)
export const DEV_UNLOCK_ALL_STAGES = __DEV__ && false;

const straight = (length: number, width = 180): CourseSection => ({ length, shift: 0, width });
const bend = (length: number, shift: number, width = 150): CourseSection => ({ length, shift, width });
// 빙판 구간 (눈길), 갈림길 구간 (네온 도시: 넓은 길이 섬으로 둘로 나뉨. risky = 장애물 많은 빠른 길 쪽)
const icy = (length: number, shift: number, width = 160): CourseSection => ({ length, shift, width, ice: true });
const fork = (length: number, risky: -1 | 1): CourseSection => ({ length, shift: 0, width: 270, fork: risky });

// 순위 별은 모든 코스가 같다
function course(id: string, config: RacerConfig): RoadRacerStage {
  return { id, stars: RANK_STARS, config };
}

// id는 진행 기록 저장 키라서 정한 뒤에는 바꾸지 않는다.
// 구간마다 3코스: 해안 도로(1~3), 사막(4~6, 회전초), 눈길(7~9, 빙판), 네온 도시(10~12, 갈림길).
// 뒤로 갈수록 길이 좁고 많이 굽고, 장애물이 촘촘하고, AI가 빠르고 실수가 적다
export const ROAD_RACER_STAGES: readonly RoadRacerStage[] = [
  // 1코스 (입문, 약 45초): 넓은 길에서 좌우로 굽기, 가운데쯤 한 번 좁아짐.
  // 고깔과 기름 위주에 트럭 조금, 부스터 캔 넉넉히 (2026-12-18: 쉽다는 의견으로 간격 420 → 320, 트럭 2 → 3)
  course('racer-1', {
    theme: 'coast',
    traffic: {
      seed: 101,
      obstacleGap: 320,
      weights: { cone: 5, oil: 3, truck: 3 },
      pairChance: 0.25,
      padGap: 1800,
      canGap: 1400,
    },
    rivals: [
      { speed: 0.86, steer: 200, mistake: 0.5, boost: 0.2 },
      { speed: 0.89, steer: 220, mistake: 0.4, boost: 0.3 },
      { speed: 0.92, steer: 230, mistake: 0.3, boost: 0.35 },
      { speed: 0.95, steer: 250, mistake: 0.25, boost: 0.4 },
      { speed: 0.98, steer: 260, mistake: 0.15, boost: 0.5 },
    ],
    sections: [
      straight(800, 180),
      bend(1000, 90),
      straight(500),
      bend(1200, -180),
      bend(900, 110),
      straight(600, 140),
      bend(900, -80, 140),
      straight(500, 170),
      bend(1100, 160),
      bend(1100, -170),
      straight(700),
      bend(1000, 120),
      straight(800),
      bend(1000, -140),
      straight(600, 150),
      bend(900, 100, 150),
      straight(1200, 180),
    ],
  }),
  // 2코스 (약 52초): 길이 조금 좁고 S자 굽이가 이어진다. 트럭과 기름이 늘고, 고깔이 두 개 나란히 자주 나온다
  course('racer-2', {
    theme: 'coast',
    traffic: {
      seed: 202,
      obstacleGap: 290,
      weights: { cone: 4, oil: 4, truck: 4 },
      pairChance: 0.35,
      padGap: 1700,
      canGap: 1500,
    },
    rivals: [
      { speed: 0.88, steer: 210, mistake: 0.45, boost: 0.25 },
      { speed: 0.91, steer: 230, mistake: 0.35, boost: 0.35 },
      { speed: 0.94, steer: 240, mistake: 0.25, boost: 0.4 },
      { speed: 0.97, steer: 260, mistake: 0.2, boost: 0.45 },
      { speed: 0.99, steer: 270, mistake: 0.12, boost: 0.55 },
    ],
    sections: [
      straight(800, 170),
      bend(900, -120, 150),
      bend(900, 200, 150),
      bend(900, -180, 150),
      straight(600, 160),
      bend(1000, 150, 140),
      straight(500, 130),
      bend(800, -90, 130),
      straight(600, 170),
      bend(900, -120, 150),
      bend(900, 180, 150),
      straight(700, 160),
      bend(1000, -170, 140),
      bend(900, 120, 140),
      straight(500, 130),
      bend(900, -60, 130),
      straight(700, 170),
      bend(1000, 140, 150),
      straight(600, 160),
      bend(900, -150, 140),
      bend(900, 100, 140),
      straight(1100, 170),
    ],
  }),
  // 3코스 (해안 구간 마무리, 약 58초): 좁은 길과 급한 굽이, 장애물이 가장 촘촘하고 AI가 가장 빠르다
  course('racer-3', {
    theme: 'coast',
    traffic: {
      seed: 303,
      obstacleGap: 260,
      weights: { cone: 5, oil: 4, truck: 4 },
      pairChance: 0.45,
      padGap: 1600,
      canGap: 1600,
    },
    rivals: [
      { speed: 0.9, steer: 220, mistake: 0.4, boost: 0.3 },
      { speed: 0.93, steer: 240, mistake: 0.3, boost: 0.4 },
      { speed: 0.96, steer: 250, mistake: 0.22, boost: 0.45 },
      { speed: 0.98, steer: 270, mistake: 0.15, boost: 0.5 },
      { speed: 0.99, steer: 280, mistake: 0.12, boost: 0.55 },
    ],
    sections: [
      straight(800, 160),
      bend(800, 170, 140),
      bend(800, -220, 140),
      straight(500, 120),
      bend(900, 130, 130),
      bend(800, -160, 130),
      straight(600, 150),
      bend(700, 200, 140),
      bend(700, -200, 140),
      straight(500, 120),
      bend(800, 100, 120),
      straight(600, 160),
      bend(900, -150, 140),
      bend(800, 180, 140),
      straight(500, 125),
      bend(800, -120, 125),
      bend(800, 140, 140),
      straight(600, 150),
      bend(900, -160, 140),
      bend(800, 90, 140),
      straight(500, 130),
      bend(800, -130, 130),
      bend(800, 170, 140),
      straight(600, 150),
      bend(900, -110, 140),
      straight(1100, 160),
    ],
  }),
  // 4코스 (사막 1, 약 58초): 회전초 처음 등장. 넓은 길에서 굴러다니는 회전초를 피하는 연습
  course('racer-4', {
    theme: 'desert',
    traffic: {
      seed: 404,
      obstacleGap: 280,
      weights: { cone: 4, oil: 3, truck: 3, tumbleweed: 3 },
      pairChance: 0.3,
      padGap: 1600,
      canGap: 1500,
    },
    rivals: [
      { speed: 0.9, steer: 220, mistake: 0.4, boost: 0.3 },
      { speed: 0.922, steer: 232, mistake: 0.33, boost: 0.36 },
      { speed: 0.944, steer: 244, mistake: 0.26, boost: 0.42 },
      { speed: 0.966, steer: 256, mistake: 0.19, boost: 0.48 },
      { speed: 0.988, steer: 268, mistake: 0.12, boost: 0.54 },
    ],
    sections: [
      straight(1100, 180),
      bend(1200, 120),
      straight(950, 170),
      bend(1350, -160),
      bend(1200, 100, 150),
      straight(1100, 170),
      bend(1350, -120),
      bend(1200, 170, 150),
      straight(800, 150),
      bend(1350, -150),
      straight(950, 170),
      bend(1200, 110, 150),
      bend(1200, -90, 150),
      straight(950, 160),
      bend(1350, 130),
      straight(1500, 180),
    ],
  }),
  // 5코스 (사막 2, 약 52초): 회전초가 늘고 S자 굽이에서 굴러온다
  course('racer-5', {
    theme: 'desert',
    traffic: {
      seed: 505,
      obstacleGap: 270,
      weights: { cone: 4, oil: 3, truck: 3, tumbleweed: 4 },
      pairChance: 0.35,
      padGap: 1600,
      canGap: 1500,
    },
    rivals: [
      { speed: 0.91, steer: 230, mistake: 0.36, boost: 0.35 },
      { speed: 0.932, steer: 242, mistake: 0.29, boost: 0.41 },
      { speed: 0.954, steer: 254, mistake: 0.22, boost: 0.47 },
      { speed: 0.976, steer: 266, mistake: 0.15, boost: 0.53 },
      { speed: 0.998, steer: 278, mistake: 0.08, boost: 0.59 },
    ],
    sections: [
      straight(1100, 170),
      bend(1200, -150, 150),
      bend(1200, 190, 150),
      straight(800, 140),
      bend(1350, -170, 145),
      bend(1100, 120, 145),
      straight(950, 160),
      bend(1200, -100, 140),
      bend(1200, 160, 150),
      straight(800, 140),
      bend(1350, -180, 150),
      bend(1200, 130, 150),
      straight(950, 160),
      bend(1200, -90, 140),
      straight(1500, 170),
    ],
  }),
  // 6코스 (사막 마무리, 약 56초): 회전초가 가장 많고 좁은 굽이가 이어진다
  course('racer-6', {
    theme: 'desert',
    traffic: {
      seed: 606,
      obstacleGap: 255,
      weights: { cone: 4, oil: 3, truck: 4, tumbleweed: 5 },
      pairChance: 0.4,
      padGap: 1600,
      canGap: 1500,
    },
    rivals: [
      { speed: 0.92, steer: 240, mistake: 0.32, boost: 0.4 },
      { speed: 0.94, steer: 252, mistake: 0.25, boost: 0.46 },
      { speed: 0.96, steer: 264, mistake: 0.18, boost: 0.52 },
      { speed: 0.98, steer: 276, mistake: 0.11, boost: 0.58 },
      { speed: 1.0, steer: 288, mistake: 0.06, boost: 0.64 },
    ],
    sections: [
      straight(1100, 160),
      bend(1100, 170, 140),
      bend(1100, -210, 140),
      straight(800, 130),
      bend(1200, 140, 135),
      bend(1100, -170, 135),
      straight(800, 150),
      bend(1100, 200, 140),
      bend(1100, -190, 140),
      straight(700, 125),
      bend(1100, 110, 130),
      straight(800, 150),
      bend(1200, -150, 140),
      bend(1100, 160, 140),
      straight(800, 135),
      bend(1100, -120, 135),
      straight(1500, 160),
    ],
  }),
  // 7코스 (눈길 1, 약 52초): 빙판 처음 등장. 곧은 빙판 두 곳에서 미끄러지는 느낌 익히기
  course('racer-7', {
    theme: 'snow',
    traffic: {
      seed: 707,
      obstacleGap: 280,
      weights: { cone: 5, oil: 3, truck: 3 },
      pairChance: 0.3,
      padGap: 1600,
      canGap: 1500,
    },
    rivals: [
      { speed: 0.92, steer: 230, mistake: 0.36, boost: 0.35 },
      { speed: 0.94, steer: 242, mistake: 0.29, boost: 0.41 },
      { speed: 0.96, steer: 254, mistake: 0.22, boost: 0.47 },
      { speed: 0.98, steer: 266, mistake: 0.15, boost: 0.53 },
      { speed: 1.0, steer: 278, mistake: 0.08, boost: 0.59 },
    ],
    sections: [
      straight(1100, 180),
      bend(1200, 120),
      straight(800, 170),
      icy(1200, 0, 180),
      straight(700, 170),
      bend(1350, -160),
      bend(1200, 110, 150),
      straight(950, 170),
      icy(1350, -60, 170),
      straight(800, 160),
      bend(1350, 150),
      bend(1200, -120, 150),
      straight(950, 170),
      bend(1200, 90, 150),
      straight(1500, 180),
    ],
  }),
  // 8코스 (눈길 2, 약 52초): 굽은 빙판이 세 곳. 빙판 위 장애물은 일찍 피하기
  course('racer-8', {
    theme: 'snow',
    traffic: {
      seed: 808,
      obstacleGap: 265,
      weights: { cone: 5, oil: 3, truck: 3 },
      pairChance: 0.35,
      padGap: 1600,
      canGap: 1500,
    },
    rivals: [
      { speed: 0.93, steer: 240, mistake: 0.32, boost: 0.4 },
      { speed: 0.95, steer: 252, mistake: 0.25, boost: 0.46 },
      { speed: 0.97, steer: 264, mistake: 0.18, boost: 0.52 },
      { speed: 0.99, steer: 276, mistake: 0.11, boost: 0.58 },
      { speed: 1.01, steer: 288, mistake: 0.06, boost: 0.64 },
    ],
    sections: [
      straight(1100, 170),
      bend(1200, -140, 150),
      icy(1350, 120, 165),
      straight(700, 150),
      bend(1200, -170, 145),
      bend(1100, 130, 145),
      icy(1350, -110, 160),
      straight(800, 150),
      bend(1200, 160, 150),
      straight(800, 140),
      icy(1500, -140, 160),
      straight(700, 150),
      bend(1200, 100, 145),
      bend(1200, -90, 150),
      straight(1500, 170),
    ],
  }),
  // 9코스 (눈길 마무리, 약 54초): 빙판이 네 곳, 좁고 굽은 빙판도 나온다
  course('racer-9', {
    theme: 'snow',
    traffic: {
      seed: 909,
      obstacleGap: 255,
      weights: { cone: 5, oil: 3, truck: 4 },
      pairChance: 0.4,
      padGap: 1600,
      canGap: 1500,
    },
    rivals: [
      { speed: 0.94, steer: 250, mistake: 0.28, boost: 0.45 },
      { speed: 0.96, steer: 262, mistake: 0.21, boost: 0.51 },
      { speed: 0.98, steer: 274, mistake: 0.14, boost: 0.57 },
      { speed: 1.0, steer: 286, mistake: 0.07, boost: 0.63 },
      { speed: 1.02, steer: 298, mistake: 0.06, boost: 0.69 },
    ],
    sections: [
      straight(1100, 160),
      icy(1200, 140, 160),
      bend(1100, -180, 140),
      straight(700, 130),
      icy(1350, -120, 150),
      straight(700, 140),
      bend(1100, 190, 140),
      bend(1100, -160, 140),
      icy(1500, 100, 150),
      straight(700, 130),
      bend(1200, -130, 135),
      bend(1100, 150, 140),
      icy(1350, -140, 150),
      straight(800, 150),
      bend(1200, 110, 140),
      straight(1500, 160),
    ],
  }),
  // 10코스 (네온 도시 1, 약 46초): 갈림길 처음 등장. 장애물 많은 빠른 길과 울퉁불퉁한 편한 길 중 고르기
  course('racer-10', {
    theme: 'neon',
    traffic: {
      seed: 1010,
      obstacleGap: 265,
      weights: { cone: 5, oil: 3, truck: 4 },
      pairChance: 0.35,
      padGap: 1600,
      canGap: 1500,
      forkGap: 180,
    },
    rivals: [
      { speed: 0.94, steer: 240, mistake: 0.3, boost: 0.4 },
      { speed: 0.96, steer: 252, mistake: 0.23, boost: 0.46 },
      { speed: 0.98, steer: 264, mistake: 0.16, boost: 0.52 },
      { speed: 1.0, steer: 276, mistake: 0.09, boost: 0.58 },
      { speed: 1.02, steer: 288, mistake: 0.06, boost: 0.64 },
    ],
    sections: [
      straight(1100, 180),
      bend(1200, 130),
      straight(800, 170),
      bend(1350, -160),
      straight(700, 200),
      fork(1600, 1),
      straight(800, 170),
      bend(1200, 120, 150),
      bend(1200, -150, 150),
      straight(800, 160),
      bend(1350, 140),
      bend(1200, -100, 150),
      straight(1500, 180),
    ],
  }),
  // 11코스 (네온 도시 2, 약 50초): 갈림길이 두 번, 빠른 길이 왼쪽·오른쪽 바뀐다
  course('racer-11', {
    theme: 'neon',
    traffic: {
      seed: 1111,
      obstacleGap: 255,
      weights: { cone: 5, oil: 3, truck: 4 },
      pairChance: 0.4,
      padGap: 1600,
      canGap: 1500,
      forkGap: 170,
    },
    rivals: [
      { speed: 0.95, steer: 250, mistake: 0.26, boost: 0.45 },
      { speed: 0.969, steer: 262, mistake: 0.19, boost: 0.51 },
      { speed: 0.988, steer: 274, mistake: 0.12, boost: 0.57 },
      { speed: 1.007, steer: 286, mistake: 0.06, boost: 0.63 },
      { speed: 1.026, steer: 298, mistake: 0.06, boost: 0.69 },
    ],
    sections: [
      straight(1100, 170),
      bend(1200, -150, 150),
      bend(1200, 180, 150),
      straight(700, 200),
      fork(1600, -1),
      straight(700, 160),
      bend(1200, 160, 145),
      bend(1100, -140, 145),
      straight(700, 200),
      fork(1600, 1),
      straight(700, 160),
      bend(1200, -120, 145),
      bend(1200, 110, 150),
      straight(1500, 170),
    ],
  }),
  // 12코스 (최종, 약 56초): 갈림길 세 번, 장애물이 가장 촘촘하고 AI가 가장 빠르다
  course('racer-12', {
    theme: 'neon',
    traffic: {
      seed: 1212,
      obstacleGap: 240,
      weights: { cone: 5, oil: 3, truck: 4 },
      pairChance: 0.45,
      padGap: 1500,
      canGap: 1500,
      forkGap: 160,
    },
    rivals: [
      { speed: 0.96, steer: 260, mistake: 0.22, boost: 0.5 },
      { speed: 0.978, steer: 272, mistake: 0.15, boost: 0.56 },
      { speed: 0.996, steer: 284, mistake: 0.08, boost: 0.62 },
      { speed: 1.014, steer: 296, mistake: 0.06, boost: 0.68 },
      { speed: 1.032, steer: 308, mistake: 0.06, boost: 0.74 },
    ],
    sections: [
      straight(1100, 160),
      bend(1100, 170, 140),
      straight(700, 200),
      fork(1600, 1),
      straight(550, 150),
      bend(1100, -190, 140),
      bend(1100, 150, 140),
      straight(700, 200),
      fork(1600, -1),
      straight(550, 150),
      bend(1100, 180, 135),
      bend(1100, -170, 140),
      straight(700, 200),
      fork(1600, 1),
      straight(700, 150),
      bend(1200, -120, 140),
      straight(1500, 160),
    ],
  }),
];

export function findRoadRacerStage(stageId: string): RoadRacerStage {
  return ROAD_RACER_STAGES.find((stage) => stage.id === stageId) ?? ROAD_RACER_STAGES[0];
}
