import { useCallback } from 'react';
import { Easing, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { PATH_STEPS } from './worlds';

// 지도 위 두 주인공 말 걷기: 길 꺾임점 번호(실수)를 천천히 바꾼다. 다 걸으면 onArrive를 부른다
const MS_PER_POINT = 380 / PATH_STEPS;

export function useMapWalk(startIndex: number) {
  const position = useSharedValue(startIndex);

  const walkTo = useCallback(
    (target: number, onArrive?: () => void) => {
      const distance = Math.abs(target - position.get());
      position.set(
        withTiming(target, { duration: Math.max(1, distance * MS_PER_POINT), easing: Easing.linear }, (finished) => {
          if (finished && onArrive) scheduleOnRN(onArrive);
        })
      );
    },
    [position]
  );

  // 걷지 않고 바로 옮긴다 (월드를 넘겼을 때)
  const placeAt = useCallback((index: number) => position.set(index), [position]);

  return { position, walkTo, placeAt };
}
