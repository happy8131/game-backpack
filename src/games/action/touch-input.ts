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
  // 화면 버튼 (버블 해달 등 버튼으로 조작하는 게임, action/ui/hold-button.tsx)
  // ← → 는 누르고 있는 동안 true, 점프·쏘기는 누른 횟수 (게임 반복이 읽어 가면 0으로 돌린다)
  left: boolean;
  right: boolean;
  jumpPresses: number;
  shootPresses: number;
  // 점프 버튼을 누르고 있는지 (정글 모험: 누르는 시간으로 점프 높이 조절, 2026-12-25)
  jumpHeld: boolean;
  // 바꾸기 버튼 누른 횟수 (정글 모험: 곰 ⇄ 날다람쥐, 2026-12-25)
  swapPresses: number;
  // 상하좌우 조이스틱 (테니스, action/ui/stick-joystick.tsx): -1~1, 오른쪽·아래가 +. 손을 떼면 0
  stickX: number;
  stickY: number;
};

export function createTouchInput(): TouchInput {
  return {
    presses: 0,
    dragX: 0,
    dragY: 0,
    holding: false,
    x: 0,
    y: 0,
    left: false,
    right: false,
    jumpPresses: 0,
    shootPresses: 0,
    jumpHeld: false,
    swapPresses: 0,
    stickX: 0,
    stickY: 0,
  };
}

// 한 프레임 동안 쌓인 누름 횟수와 이동량을 비운다 (닿아 있는지, 위치, ← → 누르고 있음은 그대로)
export function clearTouchFrame(input: TouchInput): void {
  'worklet';
  input.presses = 0;
  input.jumpPresses = 0;
  input.shootPresses = 0;
  input.swapPresses = 0;
  input.dragX = 0;
  input.dragY = 0;
}
