// 이긴 줄 위에 그을 선의 위치 (화면과 무관한 계산). 값은 보드 한 변 길이에 대한 비율(0~1)이다.

// 양 끝 칸 가운데보다 선을 조금 더 길게 뺀다
const EXTRA_LENGTH = 0.2;

export type WinLineGeometry = {
  // 선 가운데 위치
  centerX: number;
  centerY: number;
  length: number;
  // 가로 기준 회전 각도(도)
  angleDeg: number;
};

function cellCenter(index: number): { x: number; y: number } {
  return { x: ((index % 3) + 0.5) / 3, y: (Math.floor(index / 3) + 0.5) / 3 };
}

// 줄의 첫 칸과 마지막 칸 가운데를 잇는 선
export function getWinLineGeometry(line: readonly number[]): WinLineGeometry {
  const start = cellCenter(line[0]);
  const end = cellCenter(line[line.length - 1]);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  return {
    centerX: (start.x + end.x) / 2,
    centerY: (start.y + end.y) / 2,
    length: Math.hypot(dx, dy) + EXTRA_LENGTH,
    angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
}
