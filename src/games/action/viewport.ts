// 게임 세계 크기와 화면 크기 맞추기 (액션 게임 공통).
// 게임 규칙은 고정된 세계 크기(예: 가로 360)로 계산하고, 그릴 때만 화면 크기에 맞춰 늘리거나 줄인다.
// 그래서 기기 화면이 달라도 속도·판정이 같다.

export type Size = { width: number; height: number };

export type Viewport = {
  // 세계 1단위가 화면 몇 픽셀인지
  scale: number;
  // 세계를 화면 가운데에 두기 위한 여백 (남는 쪽만 생김)
  offsetX: number;
  offsetY: number;
};

// 세계 전체가 화면 안에 들어오도록 가장 크게 맞춘다 (비율 유지, 남는 곳은 여백)
export function fitViewport(world: Size, screen: Size): Viewport {
  'worklet';
  if (world.width <= 0 || world.height <= 0 || screen.width <= 0 || screen.height <= 0) {
    return { scale: 1, offsetX: 0, offsetY: 0 };
  }
  const scale = Math.min(screen.width / world.width, screen.height / world.height);
  return {
    scale,
    offsetX: (screen.width - world.width * scale) / 2,
    offsetY: (screen.height - world.height * scale) / 2,
  };
}

// 화면 좌표(터치 위치)를 세계 좌표로 바꾼다
export function screenToWorld(viewport: Viewport, x: number, y: number): { x: number; y: number } {
  'worklet';
  return { x: (x - viewport.offsetX) / viewport.scale, y: (y - viewport.offsetY) / viewport.scale };
}
