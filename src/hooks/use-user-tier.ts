import { useEffect, useState } from 'react';

import { fetchUserTier, subscribeUserTier } from '@/api/subscription';
import type { Tier } from '@/games/types';

/**
 * 현재 사용자의 구독 등급. 불러오는 중에는 null.
 * 불러오는 동안 잘못 열리지 않도록, 사용하는 쪽에서 null은 무료로 취급한다.
 * 등급이 바뀌면 자동으로 다시 그린다.
 */
export function useUserTier(): Tier | null {
  const [tier, setTier] = useState<Tier | null>(null);

  useEffect(() => {
    let active = true;
    fetchUserTier()
      .then((result) => {
        if (active) setTier(result);
      })
      .catch(() => {
        // 조회에 실패하면 무료 등급으로 본다
        if (active) setTier('free');
      });
    const unsubscribe = subscribeUserTier((next) => {
      if (active) setTier(next);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return tier;
}
