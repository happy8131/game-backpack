import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { fetchTrialStartDate } from '@/api/subscription';
import { getTrialStatus, type TrialStatus } from '@/utils/trial';

/**
 * 무료 체험 상태. 불러오는 중에는 null.
 * 화면이 처음 열릴 때, 그리고 앱이 백그라운드에서 다시 앞으로 나올 때마다
 * 현재 시각 기준으로 다시 계산한다. (다음 날 앱을 다시 열면 남은 일수가 줄어든다)
 */
export function useTrialStatus(): TrialStatus | null {
  const [status, setStatus] = useState<TrialStatus | null>(null);

  useEffect(() => {
    let active = true;

    const refresh = () => {
      fetchTrialStartDate()
        .then((startedAt) => {
          if (active) setStatus(getTrialStatus(startedAt, new Date()));
        })
        .catch(() => {
          // 조회에 실패하면 체험 표시를 하지 않는다
          if (active) setStatus({ kind: 'none' });
        });
    };

    refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return status;
}
