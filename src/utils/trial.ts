// 무료 체험 기간 계산 (화면과 분리된 순수 함수)

// 가입 후 무료 체험 일수 (SPEC.md: 7일)
export const TRIAL_DAYS = 7;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type TrialStatus =
  | { kind: 'none' } // 체험을 시작하지 않음
  | { kind: 'active'; daysLeft: number; endsAt: Date } // 체험 중
  | { kind: 'ended' }; // 체험 끝남

// 체험 종료 시각: 시작 시각 + 7일 (스토어 구독 체험과 같은 방식)
export function getTrialEnd(startedAt: Date): Date {
  return new Date(startedAt.getTime() + TRIAL_DAYS * MS_PER_DAY);
}

// 기기 시간대 기준 날짜 차이(일). 시각은 무시하고 날짜만 비교한다.
function diffCalendarDays(from: Date, to: Date): number {
  const fromDay = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const toDay = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((toDay - fromDay) / MS_PER_DAY);
}

/**
 * 체험 상태를 계산한다.
 * daysLeft는 오늘부터 종료일까지 남은 날짜 수: 시작일은 7, 종료일 당일(종료 시각 전)은 0(D-Day).
 */
export function getTrialStatus(startedAt: Date | null, now: Date): TrialStatus {
  if (!startedAt) return { kind: 'none' };
  const endsAt = getTrialEnd(startedAt);
  if (now.getTime() >= endsAt.getTime()) return { kind: 'ended' };
  return { kind: 'active', daysLeft: diffCalendarDays(now, endsAt), endsAt };
}

// 런처 표시용 문구: "무료 체험 D-3", 종료일 당일은 "무료 체험 D-Day"
export function formatTrialBadge(daysLeft: number): string {
  return daysLeft <= 0 ? '무료 체험 D-Day' : `무료 체험 D-${daysLeft}`;
}
