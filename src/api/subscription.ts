import type { Tier } from '@/games/types';

type TierListener = (tier: Tier) => void;

// 개발용 목업 등급. 2단계(RevenueCat 연동)에서 실제 구독 권한(entitlement) 조회로 교체한다.
// 개발 빌드에서는 런처의 개발용 버튼(setMockUserTier)으로 바꿀 수 있다.
let mockUserTier: Tier = 'free';
const listeners = new Set<TierListener>();

// 현재 사용자의 구독 등급을 가져온다.
// 나중에 네트워크 조회로 바뀌므로 지금부터 비동기 함수로 둔다.
export async function fetchUserTier(): Promise<Tier> {
  return mockUserTier;
}

// 등급이 바뀔 때 알림을 받는다. (RevenueCat도 구독 정보 변경 리스너를 제공하므로 같은 형태로 둔다)
// 반환값을 호출하면 구독을 해제한다.
export function subscribeUserTier(listener: TierListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// [개발 전용] 목업 등급을 바꾼다. 출시 빌드(__DEV__ = false)에서는 아무 동작도 하지 않는다.
export function setMockUserTier(tier: Tier): void {
  if (!__DEV__) return;
  mockUserTier = tier;
  listeners.forEach((listener) => listener(tier));
}
