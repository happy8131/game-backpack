import { createContext, useContext, type ReactNode } from 'react';

// 스테이지 게임을 띄울 때 공통 화면(게임 화면)이 게임에 알려 주는 구독 등급 정보 (16번 작업).
// 스테이지 탭과 게임 안 "다음 스테이지"가 이걸로 무료 맛보기 밖의 스테이지를 막는다
export type StageSession = {
  // 이 스테이지(0부터 센 순서)를 지금 등급으로 할 수 있는지 (앞 스테이지를 깼는지는 게임이 따로 본다)
  canPlayStage: (stageIndex: number) => boolean;
  // 등급이 모자란 스테이지를 고르면 구독 안내를 띄운다
  showSubscribeGuide: () => void;
  // 등급 잠금 탭에 보일 등급 이름 (예: 구독)
  lockedTierLabel: string;
  // 결과 창의 "다음 스테이지": 무료 사용자는 3번에 한 번 광고를 본 뒤 go를 부른다 (2026-12-21)
  beforeNextStage: (go: () => void) => void;
};

// 공통 화면 없이 게임만 띄울 때 (모든 스테이지 허용)
const DEFAULT_SESSION: StageSession = {
  canPlayStage: () => true,
  showSubscribeGuide: () => {},
  lockedTierLabel: '',
  beforeNextStage: (go) => go(),
};

const StageSessionContext = createContext<StageSession>(DEFAULT_SESSION);

export function StageSessionProvider({ value, children }: { value: StageSession; children: ReactNode }) {
  return <StageSessionContext.Provider value={value}>{children}</StageSessionContext.Provider>;
}

export function useStageSession(): StageSession {
  return useContext(StageSessionContext);
}
