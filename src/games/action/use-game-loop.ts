import { useEffect } from 'react';
import { useFrameCallback, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { clearTouchFrame, type TouchInput } from './touch-input';

// 한 프레임에 진행할 최대 시간(초). 잠깐 멈칫한 뒤 한 번에 크게 움직여 벽을 뚫는 일을 막는다.
const MAX_STEP_SECONDS = 1 / 20;

/**
 * 한 프레임 진행 (worklet). 세계를 그 자리에서 바꾸고, 소리·점수처럼 JS에서 처리할 일은 events에 넣는다.
 * - dt: 지난 프레임 뒤로 흐른 시간(초)
 * - touch: 이번 프레임의 터치 입력 (누름 횟수, 이동량)
 */
export type GameStep<World, Event> = (world: World, dt: number, touch: TouchInput, events: Event[]) => void;

type GameLoopOptions<World, Event> = {
  world: SharedValue<World>;
  input: SharedValue<TouchInput>;
  step: GameStep<World, Event>;
  // false면 멈춘다 (일시정지, 게임 끝)
  running: boolean;
  // 한 프레임에서 생긴 사건들을 JS 쪽에서 받는다. 컴포넌트 밖이나 몸통에서 만든 함수여야 한다.
  onEvents: (events: Event[]) => void;
};

// 게임 반복 (액션 게임 공통): 화면이 새로 그려질 때마다 UI 스레드에서 step을 부른다.
// 세계가 바뀌면 game-canvas가 알아서 다시 그린다.
export function useGameLoop<World, Event>({ world, input, step, running, onEvents }: GameLoopOptions<World, Event>) {
  const frameCallback = useFrameCallback((frame) => {
    // 시작(또는 다시 시작) 직후 첫 프레임은 흐른 시간을 알 수 없어서 건너뛴다
    if (frame.timeSincePreviousFrame === null) return;
    const dt = Math.min(frame.timeSincePreviousFrame / 1000, MAX_STEP_SECONDS);

    const touch = { ...input.get() };
    input.modify((value) => {
      'worklet';
      clearTouchFrame(value);
      return value;
    });

    const events: Event[] = [];
    world.modify((value) => {
      'worklet';
      step(value, dt, touch, events);
      return value;
    });
    if (events.length > 0) scheduleOnRN(onEvents, events);
  }, false);

  useEffect(() => {
    frameCallback.setActive(running);
  }, [frameCallback, running]);
}
