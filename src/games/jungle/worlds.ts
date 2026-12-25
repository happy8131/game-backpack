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
  // 길: 스테이지 자리 5개와 출구, 사이 꺾임점 (아래 → 위로 올라간다)
  path: readonly MapPoint[];
};

export const STAGES_PER_WORLD = 5;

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
      { x: 0.68, y: 0.18 },
      { x: 0.5, y: 0.09, node: 'exit' },
    ],
  },
  {
    id: 'cave',
    nameKey: 'jungle.world.cave',
    ground: '#4a4038',
    pathColor: '#a08a6a',
    decorations: [
      { x: 0.14, y: 0.25, emoji: '🪨', size: 44 },
      { x: 0.84, y: 0.4, emoji: '⛏️', size: 36 },
      { x: 0.86, y: 0.78, emoji: '💎', size: 30 },
      { x: 0.12, y: 0.68, emoji: '🦇', size: 32 },
    ],
    path: [
      { x: 0.5, y: 0.9, node: 0 },
      { x: 0.26, y: 0.84 },
      { x: 0.24, y: 0.74, node: 1 },
      { x: 0.5, y: 0.68 },
      { x: 0.74, y: 0.6, node: 2 },
      { x: 0.7, y: 0.5 },
      { x: 0.42, y: 0.45, node: 3 },
      { x: 0.3, y: 0.34 },
      { x: 0.46, y: 0.25, node: 4 },
      { x: 0.7, y: 0.17 },
      { x: 0.6, y: 0.08, node: 'exit' },
    ],
  },
  {
    id: 'waterfall',
    nameKey: 'jungle.world.waterfall',
    ground: '#2f6f7a',
    pathColor: '#d8c79a',
    decorations: [
      { x: 0.5, y: 0.15, emoji: '🌊', size: 44 },
      { x: 0.14, y: 0.4, emoji: '🪵', size: 36 },
      { x: 0.86, y: 0.55, emoji: '🐢', size: 32 },
      { x: 0.16, y: 0.8, emoji: '🌺', size: 32 },
    ],
    path: [
      { x: 0.78, y: 0.9, node: 0 },
      { x: 0.55, y: 0.86 },
      { x: 0.3, y: 0.8, node: 1 },
      { x: 0.32, y: 0.68 },
      { x: 0.6, y: 0.63, node: 2 },
      { x: 0.74, y: 0.52 },
      { x: 0.55, y: 0.44, node: 3 },
      { x: 0.3, y: 0.38 },
      { x: 0.32, y: 0.26, node: 4 },
      { x: 0.55, y: 0.2 },
      { x: 0.78, y: 0.1, node: 'exit' },
    ],
  },
  {
    id: 'snow',
    nameKey: 'jungle.world.snow',
    ground: '#c9dbe6',
    pathColor: '#8fa3b3',
    decorations: [
      { x: 0.5, y: 0.1, emoji: '🏔️', size: 54 },
      { x: 0.14, y: 0.35, emoji: '🌲', size: 40 },
      { x: 0.86, y: 0.6, emoji: '⛄', size: 36 },
      { x: 0.14, y: 0.78, emoji: '❄️', size: 30 },
    ],
    path: [
      { x: 0.3, y: 0.9, node: 0 },
      { x: 0.55, y: 0.84 },
      { x: 0.76, y: 0.76, node: 1 },
      { x: 0.62, y: 0.66 },
      { x: 0.38, y: 0.6, node: 2 },
      { x: 0.26, y: 0.5 },
      { x: 0.46, y: 0.42, node: 3 },
      { x: 0.7, y: 0.34 },
      { x: 0.6, y: 0.24, node: 4 },
      { x: 0.42, y: 0.18 },
      { x: 0.5, y: 0.08, node: 'exit' },
    ],
  },
];

// 길 위에서 스테이지 자리(또는 출구)가 몇 번째 점인지
export function pathIndexOf(world: JungleWorldInfo, node: number | 'exit'): number {
  return world.path.findIndex((point) => point.node === node);
}
