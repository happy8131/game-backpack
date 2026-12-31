// 정글 모험 월드 (2026-12-26 사용자 결정): 4월드 × 5스테이지, 월드마다 5번째가 보스.
// 지도 자리(MapPoint)는 세로 지도 화면 기준 0~1 비율 좌표. node가 있으면 그 월드 안 스테이지 자리(0~4), 'exit'는 다음 월드로 가는 출구

export type JungleWorldId = 'jungle' | 'cave' | 'waterfall' | 'snow';

export type MapPoint = { x: number; y: number; node?: number | 'exit' };

export type JungleWorldInfo = {
  id: JungleWorldId;
  nameKey: `jungle.world.${JungleWorldId}`;
  // 지도 그림(map-images.ts)이 덮지 못한 가장자리에 보이는 바탕색
  ground: string;
  // 길: 스테이지 자리 5개와 출구, 사이 꺾임점. 월드마다 가는 방향이 다르다 (2026-12-28 사용자 요청):
  // 정글 아래→위, 동굴 위→아래, 폭포 왼쪽→오른쪽, 눈 산은 바닷가에서 꼭대기로 (2026-12-31). 위쪽 0.17까지는 월드 이름 막대 자리라 비워 둔다
  // 지도 그림이 이 길에 맞춰 그려져 있으니, 자리를 바꾸면 그림도 다시 만들어야 한다
  path: readonly MapPoint[];
};

export const STAGES_PER_WORLD = 5;

// 꺾임점 사이를 나누는 수 (걷는 빠르기 use-map-walk.ts도 이 값으로 맞춘다)
export const PATH_STEPS = 6;

function curveAt(before: number, from: number, to: number, after: number, t: number): number {
  return 0.5 * (2 * from + (to - before) * t + (2 * before - 5 * from + 4 * to - after) * t * t + (3 * from - before - 3 * to + after) * t * t * t);
}

// 꺾임점을 모두 지나는 부드러운 곡선(캣멀-롬)으로 잘게 나눈다. 지도 그림의 흙길과 같은 곡선
function smoothPath(points: readonly MapPoint[]): MapPoint[] {
  const last = points.length - 1;
  const result: MapPoint[] = [];
  for (let i = 0; i < last; i++) {
    const before = points[Math.max(0, i - 1)];
    const after = points[Math.min(last, i + 2)];
    result.push(points[i]);
    for (let k = 1; k < PATH_STEPS; k++) {
      const t = k / PATH_STEPS;
      result.push({ x: curveAt(before.x, points[i].x, points[i + 1].x, after.x, t), y: curveAt(before.y, points[i].y, points[i + 1].y, after.y, t) });
    }
  }
  result.push(points[last]);
  return result;
}

export const JUNGLE_WORLDS: readonly JungleWorldInfo[] = [
  {
    id: 'jungle',
    nameKey: 'jungle.world.jungle',
    ground: '#1f5a2c',
    path: smoothPath([
      { x: 0.2, y: 0.9, node: 0 },
      { x: 0.45, y: 0.86 },
      { x: 0.7, y: 0.82, node: 1 },
      { x: 0.76, y: 0.7 },
      { x: 0.55, y: 0.64, node: 2 },
      { x: 0.3, y: 0.6 },
      { x: 0.24, y: 0.47, node: 3 },
      { x: 0.36, y: 0.36 },
      { x: 0.62, y: 0.3, node: 4 },
      { x: 0.66, y: 0.2 },
      { x: 0.42, y: 0.18, node: 'exit' },
    ]),
  },
  {
    id: 'cave',
    nameKey: 'jungle.world.cave',
    ground: '#2f2838',
    // 위 → 아래: 동굴 속으로 내려간다
    path: smoothPath([
      { x: 0.2, y: 0.25, node: 0 },
      { x: 0.46, y: 0.23 },
      { x: 0.74, y: 0.29, node: 1 },
      { x: 0.82, y: 0.4 },
      { x: 0.56, y: 0.46, node: 2 },
      { x: 0.3, y: 0.5 },
      { x: 0.2, y: 0.61, node: 3 },
      { x: 0.34, y: 0.72 },
      { x: 0.64, y: 0.75, node: 4 },
      { x: 0.8, y: 0.84 },
      { x: 0.6, y: 0.93, node: 'exit' },
    ]),
  },
  {
    id: 'waterfall',
    nameKey: 'jungle.world.waterfall',
    ground: '#1f7f98',
    // 왼쪽 → 오른쪽: 물결치듯 강을 따라간다
    path: smoothPath([
      { x: 0.1, y: 0.46, node: 0 },
      { x: 0.16, y: 0.58 },
      { x: 0.28, y: 0.66, node: 1 },
      { x: 0.38, y: 0.58 },
      { x: 0.44, y: 0.46, node: 2 },
      { x: 0.5, y: 0.36 },
      { x: 0.62, y: 0.32, node: 3 },
      { x: 0.72, y: 0.4 },
      { x: 0.77, y: 0.52, node: 4 },
      { x: 0.82, y: 0.64 },
      { x: 0.91, y: 0.72, node: 'exit' },
    ]),
  },
  {
    id: 'snow',
    nameKey: 'jungle.world.snow',
    ground: '#2f74a3',
    // 바닷가 → 꼭대기: 오른쪽 산길을 돌아 봉우리 밑 깃발까지 오른다
    path: smoothPath([
      { x: 0.15, y: 0.885, node: 0 },
      { x: 0.3, y: 0.872 },
      { x: 0.45, y: 0.862, node: 1 },
      { x: 0.62, y: 0.855 },
      { x: 0.77, y: 0.8, node: 2 },
      { x: 0.76, y: 0.69 },
      { x: 0.85, y: 0.575, node: 3 },
      { x: 0.8, y: 0.45 },
      { x: 0.64, y: 0.36, node: 4 },
      { x: 0.5, y: 0.31 },
      { x: 0.35, y: 0.345, node: 'exit' },
    ]),
  },
];

// 길 위에서 스테이지 자리(또는 출구)가 몇 번째 점인지
export function pathIndexOf(world: JungleWorldInfo, node: number | 'exit'): number {
  return world.path.findIndex((point) => point.node === node);
}
