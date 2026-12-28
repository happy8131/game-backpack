// 정글 모험 월드 (2026-12-26 사용자 결정): 4월드 × 5스테이지, 월드마다 5번째가 보스.
// 지도 자리(MapPoint)는 세로 지도 화면 기준 0~1 비율 좌표. node가 있으면 그 월드 안 스테이지 자리(0~4), 'exit'는 다음 월드로 가는 출구

export type JungleWorldId = 'jungle' | 'cave' | 'waterfall' | 'snow';

export type MapPoint = { x: number; y: number; node?: number | 'exit' };

export type JungleWorldInfo = {
  id: JungleWorldId;
  nameKey: `jungle.world.${JungleWorldId}`;
  // 지도 바탕색 (19-3d에서 월드별 그림으로 바꿈)
  ground: string;
  pathColor: string;
  // 지도 장식 이모지 (임시)
  decorations: readonly { x: number; y: number; emoji: string; size: number }[];
  // 길: 스테이지 자리 5개와 출구, 사이 꺾임점. 월드마다 가는 방향이 다르다 (2026-12-28 사용자 요청):
  // 정글 아래→위, 동굴 위→아래, 폭포 왼쪽→오른쪽, 눈 산 반원. 위쪽 0.17까지는 월드 이름 막대 자리라 비워 둔다
  path: readonly MapPoint[];
};

export const STAGES_PER_WORLD = 5;

// 반원 길: 왼쪽 아래에서 위로 돌아 오른쪽 아래로. 자리 5개와 출구, 사이마다 꺾임점 하나
function arcPath(centerX: number, centerY: number, radiusX: number, radiusY: number): MapPoint[] {
  const steps = STAGES_PER_WORLD * 2;
  return Array.from({ length: steps + 1 }, (_, index): MapPoint => {
    const angle = Math.PI * (1 - index / steps);
    const x = centerX + Math.cos(angle) * radiusX;
    const y = centerY - Math.sin(angle) * radiusY;
    if (index === steps) return { x, y, node: 'exit' };
    return index % 2 === 0 ? { x, y, node: index / 2 } : { x, y };
  });
}

export const JUNGLE_WORLDS: readonly JungleWorldInfo[] = [
  {
    id: 'jungle',
    nameKey: 'jungle.world.jungle',
    ground: '#3f7d34',
    pathColor: '#c9a46a',
    decorations: [
      { x: 0.12, y: 0.18, emoji: '🌴', size: 46 },
      { x: 0.86, y: 0.3, emoji: '🌳', size: 50 },
      { x: 0.1, y: 0.56, emoji: '🌿', size: 38 },
      { x: 0.88, y: 0.72, emoji: '🌴', size: 44 },
      { x: 0.55, y: 0.5, emoji: '🛖', size: 40 },
    ],
    path: [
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
    ],
  },
  {
    id: 'cave',
    nameKey: 'jungle.world.cave',
    ground: '#4a4038',
    pathColor: '#a08a6a',
    decorations: [
      { x: 0.14, y: 0.4, emoji: '🪨', size: 44 },
      { x: 0.88, y: 0.56, emoji: '⛏️', size: 36 },
      { x: 0.14, y: 0.84, emoji: '💎', size: 30 },
      { x: 0.54, y: 0.6, emoji: '🦇', size: 32 },
    ],
    // 위 → 아래: 동굴 속으로 내려간다
    path: [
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
    ],
  },
  {
    id: 'waterfall',
    nameKey: 'jungle.world.waterfall',
    ground: '#2f6f7a',
    pathColor: '#d8c79a',
    decorations: [
      { x: 0.24, y: 0.28, emoji: '🌊', size: 44 },
      { x: 0.6, y: 0.76, emoji: '🪵', size: 36 },
      { x: 0.88, y: 0.32, emoji: '🐢', size: 32 },
      { x: 0.16, y: 0.84, emoji: '🌺', size: 32 },
    ],
    // 왼쪽 → 오른쪽: 물결치듯 강을 따라간다
    path: [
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
    ],
  },
  {
    id: 'snow',
    nameKey: 'jungle.world.snow',
    ground: '#c9dbe6',
    pathColor: '#8fa3b3',
    decorations: [
      { x: 0.5, y: 0.62, emoji: '🏔️', size: 72 },
      { x: 0.13, y: 0.28, emoji: '🌲', size: 40 },
      { x: 0.5, y: 0.84, emoji: '⛄', size: 36 },
      { x: 0.88, y: 0.27, emoji: '❄️', size: 30 },
    ],
    // 반원: 큰 산을 빙 둘러 넘어간다
    path: arcPath(0.5, 0.74, 0.38, 0.42),
  },
];

// 길 위에서 스테이지 자리(또는 출구)가 몇 번째 점인지
export function pathIndexOf(world: JungleWorldInfo, node: number | 'exit'): number {
  return world.path.findIndex((point) => point.node === node);
}
