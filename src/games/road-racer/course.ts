import { FORK_MEDIAN, MAX_VIEW_HEIGHT, RACER_WORLD_SIZE, ROAD_SAMPLE_STEP } from './physics';

// 코스 모양: 구간(길이, 옆으로 굽는 양, 도로 폭)을 이어 붙여 만들고, 그리기·판정에 쓰도록
// ROAD_SAMPLE_STEP마다 도로 가운데와 폭을 미리 계산해 둔다 (게임 반복에서는 표에서 읽기만 한다)

export type CourseSection = {
  // 이 구간의 길이 (세계 단위)
  length: number;
  // 이 구간 동안 도로 가운데가 옆으로 옮겨 가는 양 (+ 오른쪽, - 왼쪽)
  shift: number;
  // 이 구간의 도로 폭 (구간 앞부분에서 앞 구간 폭에서 바뀌어 간다)
  width: number;
  // 갈림길 (18-4e): 가운데 섬으로 길이 둘로 나뉜다. 값은 장애물이 많은 빠른 길 쪽 (-1 왼쪽, 1 오른쪽).
  // 다른 쪽은 장애물이 없지만 울퉁불퉁해서 느리다
  fork?: -1 | 1;
  // 빙판 (18-4e): 이 구간 도로 전체가 얼음
  ice?: boolean;
};

// 갈림길 하나: 섬이 다 자란 거리 범위와 빠른 길 쪽
export type Fork = { start: number; end: number; risky: -1 | 1 };

export type Road = {
  // 코스 전체 길이 (결승선 거리)
  length: number;
  centers: number[];
  widths: number[];
  // 가운데 섬 폭 (갈림길이 아니면 0), 빙판이면 1
  medians: number[];
  ice: number[];
  forks: Fork[];
  // 빙판 구간 범위 (그림에서 시작·끝 표시)
  iceZones: { start: number; end: number }[];
};

// 갈림길 섬이 자라는/줄어드는 구간 비율 (구간 앞뒤)
const FORK_GROW_START = 0.3;
const FORK_GROW_END = 0.42;
const FORK_SHRINK_START = 0.86;

// 도로가 화면 밖으로 나가지 않게 양쪽에 남길 풀밭
const SIDE_MARGIN = 10;
// 폭이 바뀌는 데 쓰는 구간 앞부분 비율
const WIDTH_BLEND = 0.3;

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

// 구간 목록으로 도로 표를 만든다 (JS 스레드, 판을 시작할 때 한 번). 결승선 뒤로도 화면 높이만큼 도로를 더 둔다
export function buildRoad(sections: readonly CourseSection[]): Road {
  const centers: number[] = [];
  const widths: number[] = [];
  const medians: number[] = [];
  const ice: number[] = [];
  const forks: Fork[] = [];
  const iceZones: { start: number; end: number }[] = [];
  let center = RACER_WORLD_SIZE.width / 2;
  let width = sections[0]?.width ?? 200;
  let length = 0;
  for (const section of sections) {
    const steps = Math.max(1, Math.round(section.length / ROAD_SAMPLE_STEP));
    const startCenter = center;
    const startWidth = width;
    if (section.fork) {
      forks.push({
        start: length + section.length * FORK_GROW_END,
        end: length + section.length * FORK_SHRINK_START,
        risky: section.fork,
      });
    }
    if (section.ice) iceZones.push({ start: length, end: length + steps * ROAD_SAMPLE_STEP });
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps;
      const blend = Math.min(1, t / WIDTH_BLEND);
      const w = startWidth + (section.width - startWidth) * smoothStep(blend);
      const half = w / 2 + SIDE_MARGIN;
      const c = startCenter + section.shift * smoothStep(t);
      centers.push(Math.min(RACER_WORLD_SIZE.width - half, Math.max(half, c)));
      widths.push(w);
      // 섬: 폭이 넓어진 뒤 자라고, 구간 끝 전에 줄어든다
      let median = 0;
      if (section.fork) {
        const grow = smoothStep(Math.min(1, Math.max(0, (t - FORK_GROW_START) / (FORK_GROW_END - FORK_GROW_START))));
        const shrink = smoothStep(Math.min(1, Math.max(0, (1 - t) / (1 - FORK_SHRINK_START))));
        median = FORK_MEDIAN * Math.min(grow, shrink);
      }
      medians.push(median);
      ice.push(section.ice ? 1 : 0);
    }
    center = Math.min(RACER_WORLD_SIZE.width, Math.max(0, startCenter + section.shift));
    width = section.width;
    length += steps * ROAD_SAMPLE_STEP;
  }
  // 결승선 뒤 곧은 길 (차가 서는 동안과 화면 위쪽에 보이는 길)
  const tail = Math.ceil(MAX_VIEW_HEIGHT / ROAD_SAMPLE_STEP) + 2;
  const lastCenter = centers[centers.length - 1] ?? center;
  for (let step = 0; step < tail; step += 1) {
    centers.push(lastCenter);
    widths.push(width);
    medians.push(0);
    ice.push(0);
  }
  return { length, centers, widths, medians, ice, forks, iceZones };
}

// 표에서 거리 d의 값을 읽는다 (worklet, 두 칸 사이는 이어서). 출발선 뒤(d < 0)는 첫 값을 쓴다
function sampleAt(values: number[], d: number): number {
  'worklet';
  const index = Math.max(0, d / ROAD_SAMPLE_STEP);
  const low = Math.min(values.length - 1, Math.floor(index));
  const high = Math.min(values.length - 1, low + 1);
  const t = index - Math.floor(index);
  return values[low] + (values[high] - values[low]) * t;
}

export function roadCenterAt(road: Road, d: number): number {
  'worklet';
  return sampleAt(road.centers, d);
}

export function roadWidthAt(road: Road, d: number): number {
  'worklet';
  return sampleAt(road.widths, d);
}

// 거리 d의 가운데 섬 반폭 (worklet, 갈림길이 아니면 0)
export function medianHalfAt(road: Road, d: number): number {
  'worklet';
  return sampleAt(road.medians, d) / 2;
}

// 거리 d가 빙판인지 (worklet)
export function isIcyAt(road: Road, d: number): boolean {
  'worklet';
  const index = Math.min(road.ice.length - 1, Math.max(0, Math.round(d / ROAD_SAMPLE_STEP)));
  return road.ice[index] === 1;
}

// 거리 d에서 x가 갈림길의 느린 편한 길 위인지 (worklet)
export function isRoughAt(road: Road, d: number, x: number): boolean {
  'worklet';
  if (medianHalfAt(road, d) < 4) return false;
  const side = x < roadCenterAt(road, d) ? -1 : 1;
  for (const fork of road.forks) {
    if (d >= fork.start - 200 && d <= fork.end + 120) return side !== fork.risky;
  }
  return false;
}

// 거리 d에서 차가 달릴 줄 위치 (worklet): 보통은 왼쪽·가운데·오른쪽 3줄, 갈림길에서는 갈래마다 2줄씩 4줄
export function laneCount(road: Road, d: number): number {
  'worklet';
  return medianHalfAt(road, d) > 8 ? 4 : 3;
}

export function laneXAt(road: Road, d: number, lane: number): number {
  'worklet';
  const center = roadCenterAt(road, d);
  const half = roadWidthAt(road, d) / 2;
  const median = medianHalfAt(road, d);
  if (median > 8) {
    // 갈래 가운데에서 갈래 폭의 1/4씩 안팎
    const branchHalf = (half - median) / 2;
    const side = lane < 2 ? -1 : 1;
    const branchCenter = center + side * (median + branchHalf);
    return branchCenter + (lane % 2 === 0 ? -1 : 1) * branchHalf * 0.45;
  }
  return center + (lane - 1) * (half - 28);
}
