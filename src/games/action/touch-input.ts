// 터치 입력 상태 (액션 게임 공통). 제스처(game-canvas)가 쓰고, 게임 반복(use-game-loop)이 매 프레임 읽어 간다.
// 좌표와 이동량은 모두 게임 세계 단위다.

export type TouchInput = {
  // 손가락을 댄 횟수 (러너 점프 등). 게임 반복이 읽어 가면 0으로 돌린다.
  presses: number;
  // 지난번에 읽어 간 뒤로 손가락이 움직인 양 (비행기 드래그 이동 등)
  dragX: number;
  dragY: number;
  // 지금 손가락이 닿아 있는지
  holding: boolean;
  // 마지막 손가락 위치
  x: number;
  y: number;
};

export function createTouchInput(): TouchInput {
  return { presses: 0, dragX: 0, dragY: 0, holding: false, x: 0, y: 0 };
}

// 한 프레임 동안 쌓인 누름 횟수와 이동량을 비운다 (닿아 있는지, 위치는 그대로)
export function clearTouchFrame(input: TouchInput): void {
  'worklet';
  input.presses = 0;
  input.dragX = 0;
  input.dragY = 0;
}
