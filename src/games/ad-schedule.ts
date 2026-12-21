// 광고 횟수 규칙 (2026-12-21 사용자 결정 "스테이지 2~3개마다 한 번"): 무료 사용자가 "다음 스테이지"를 누를 때
// AD_EVERY번에 한 번 광고. 앱을 켠 동안만 센다 (모든 게임 합쳐서)
export const AD_EVERY = 3;

let nextStageCount = 0;

// 이번 "다음 스테이지"에서 광고를 보여 줄 차례인지 (부를 때마다 하나씩 센다)
export function isAdDue(): boolean {
  nextStageCount += 1;
  return nextStageCount % AD_EVERY === 0;
}
