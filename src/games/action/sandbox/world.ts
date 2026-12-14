import type { Size } from '../viewport';

// 개발용 시험 화면의 세계: 드래그로 움직이는 공과 위에서 떨어지는 블록

export const SANDBOX_WORLD_SIZE: Size = { width: 360, height: 640 };

export type FallingBlock = { x: number; y: number; width: number; height: number; speed: number };

export type SandboxWorld = {
  player: { x: number; y: number; radius: number };
  blocks: FallingBlock[];
  // 다음 블록이 나올 때까지 남은 시간(초)
  spawnIn: number;
  // 부딪힌 뒤 공이 빨갛게 깜빡이는 남은 시간(초)
  hitFlash: number;
  // 화면을 누른 뒤 공이 커졌다 돌아오는 남은 시간(초)
  pressPulse: number;
};

// 이벤트: 부딪힘, 화면 누름
export type SandboxEvent = 'hit' | 'press';

export function createSandboxWorld(): SandboxWorld {
  return {
    player: { x: SANDBOX_WORLD_SIZE.width / 2, y: SANDBOX_WORLD_SIZE.height - 90, radius: 18 },
    blocks: [],
    spawnIn: 0.5,
    hitFlash: 0,
    pressPulse: 0,
  };
}
