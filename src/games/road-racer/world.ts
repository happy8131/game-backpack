import { buildRoad, roadCenterAt, type Road } from './course';
import { CAR_BOTTOM_GAP, GRID_COLUMN_OFFSET, GRID_ROW_GAP, RIVAL_COUNT } from './physics';
import type { RacerConfig, RacerTheme, RivalSkill } from './stages';
import { placeTrackObjects, type BoostCan, type BoostPad, type Obstacle, type ObstacleKind } from './track-objects';

// 로드 레이서 한 판의 상태 (게임 반복이 UI 스레드에서 매 프레임 바꾼다)

// 출발 전 3, 2, 1 / 달리는 중 / 내 차가 결승선을 넘음
export type RacePhase = 'countdown' | 'racing' | 'finished';

// 운전사 동물 (차 색과 얼굴): 내 차는 여우
export type Driver = 'fox' | 'rabbit' | 'bear' | 'cat' | 'panda' | 'frog';

// 차 한 대 (내 차와 AI가 같은 움직임 규칙을 쓴다, car.ts)
export type Car = {
  driver: Driver;
  // 화면 가로 위치 (차 가운데)
  x: number;
  // 출발선에서 달린 거리 (출발 칸은 출발선 뒤라서 음수일 수 있음)
  d: number;
  speed: number;
  // 옆으로 움직이는 빠르기 (차가 기울어 보이는 그림용)
  vx: number;
  // 지금 길 밖에 있는지, 갈림길의 울퉁불퉁한 길 위인지
  offRoad: boolean;
  rough: boolean;
  // 빙판에서 옆으로 미끄러지는 빠르기 (빙판이 아니면 실제로 움직인 빠르기를 따라감)
  slide: number;
  // 앞차에 막혀 속도가 깎인 뒤 남은 표시 시간 (속도계용)
  blocked: number;
  // 남은 부스터 시간, 미끄러지는 시간과 방향, 부딪혀 흔들리는 시간 (그동안 다시 안 부딪힘)
  boost: number;
  slip: number;
  slipDir: number;
  hit: number;
  // 부스터 발판 위에 있는지 (밟는 순간에만 사건을 낸다)
  onPad: boolean;
  // 모아 둔 부스터 캔 수
  cans: number;
  // 결승선을 넘은 기록 (못 넘었으면 -1)
  finishTime: number;
};

// AI 차: 실력과 머릿속 (어느 줄로 갈지, 실수로 못 보는 중인지, 다음 부스터까지)
export type Rival = Car & {
  skill: RivalSkill;
  targetX: number;
  think: number;
  blind: number;
  boostWait: number;
};

export type RaceWorld = {
  phase: RacePhase;
  // 판이 시작된 뒤 흐른 시간 (출발 전 포함, 그림 흔들기용)
  time: number;
  // 출발 뒤 흐른 시간 (기록)
  raceTime: number;
  // 출발까지 남은 시간
  countdown: number;
  // 화면 시간 표시를 고친 때
  clockShownAt: number;
  theme: RacerTheme;
  // 세계 세로 길이 (화면 빈 곳을 채우도록 기기마다 다름)
  viewHeight: number;
  road: Road;
  car: Car;
  rivals: Rival[];
  // 지금 내 순위 (1~6), 결승한 순위 (못 했으면 0)
  rank: number;
  finishRank: number;
  // 차끼리 부딪힘 진동을 너무 자주 내지 않게
  bumpCooldown: number;
  // 코스 위 물체 (track-objects.ts)
  obstacles: Obstacle[];
  pads: BoostPad[];
  cans: BoostCan[];
};

// 속도계 표시 상태: 보통 / 부스터 / 느려진 까닭 (부딪힘·길 밖·미끄러짐·돌길·앞차에 막힘)
export type SpeedState = 'normal' | 'boost' | 'hit' | 'offRoad' | 'slip' | 'rough' | 'blocked';

export type RaceEvent =
  | { type: 'count'; number: number }
  | { type: 'go' }
  | { type: 'clock'; time: number; speed: number; speedState: SpeedState }
  | { type: 'offRoad' }
  | { type: 'hit'; kind: ObstacleKind }
  | { type: 'bump' }
  | { type: 'pad' }
  | { type: 'can'; count: number }
  | { type: 'boost'; count: number }
  | { type: 'rank'; rank: number; previous: number }
  | { type: 'finish'; time: number; rank: number };

// 운전사 순서: 내가 고른 동물을 빼고 남은 순서대로 상대가 된다 (2026-12-21 운전사 고르기)
export const ALL_DRIVERS: readonly Driver[] = ['fox', 'rabbit', 'bear', 'cat', 'panda', 'frog'];
// 출발 칸 (앞줄부터 왼쪽·오른쪽). 내 차는 맨 뒤 오른쪽에서 출발해 추월해 나간다
const PLAYER_SLOT = 5;
// AI가 몇 번째 칸에 서는지 (실력 순서 0~4 → 칸): 잘하는 차가 앞쪽에 몰리지 않게 섞는다
const RIVAL_SLOTS = [2, 0, 3, 1, 4];

function makeCar(driver: Driver, x: number, d: number): Car {
  return {
    driver,
    x,
    d,
    speed: 0,
    vx: 0,
    offRoad: false,
    rough: false,
    slide: 0,
    blocked: 0,
    boost: 0,
    slip: 0,
    slipDir: 1,
    hit: 0,
    onPad: false,
    cans: 0,
    finishTime: -1,
  };
}

function slotPosition(road: Road, slot: number): { x: number; d: number } {
  const d = -Math.floor(slot / 2) * GRID_ROW_GAP;
  return { x: roadCenterAt(road, 0) + (slot % 2 === 0 ? -1 : 1) * GRID_COLUMN_OFFSET, d };
}

export function createRaceWorld(config: RacerConfig, viewHeight: number, driver: Driver = 'fox'): RaceWorld {
  const rivalDrivers = ALL_DRIVERS.filter((item) => item !== driver);
  const road = buildRoad(config.sections);
  const objects = placeTrackObjects(road, config.traffic);
  const start = slotPosition(road, PLAYER_SLOT);
  const rivals: Rival[] = config.rivals.slice(0, RIVAL_COUNT).map((skill, index) => {
    const slot = slotPosition(road, RIVAL_SLOTS[index]);
    return { ...makeCar(rivalDrivers[index], slot.x, slot.d), skill, targetX: slot.x, think: 0, blind: 0, boostWait: 2 };
  });
  return {
    phase: 'countdown',
    time: 0,
    raceTime: 0,
    countdown: 0,
    clockShownAt: 0,
    theme: config.theme,
    viewHeight,
    road,
    car: makeCar(driver, start.x, start.d),
    rivals,
    rank: rivals.length + 1,
    finishRank: 0,
    bumpCooldown: 0,
    obstacles: objects.obstacles,
    pads: objects.pads,
    cans: objects.cans,
  };
}

// 내 차가 그려지는 화면 높이 (차 가운데, worklet)
export function carScreenY(world: RaceWorld): number {
  'worklet';
  return world.viewHeight - CAR_BOTTOM_GAP;
}
