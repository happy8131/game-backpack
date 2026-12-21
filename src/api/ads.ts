// 전면 광고 (2026-12-21 결제 방식 변경: 무료 사용자는 스테이지를 넘어갈 때 3번에 한 번 광고).
// 광고 SDK 호출은 이 파일에서만 한다 (나중에 광고 회사를 바꿀 때 이 계층만 고치기 위함).
// 지금은 빈 자리: Google AdMob(react-native-google-mobile-ads)은 Expo Go에서 안 돌아가서
// 개발 빌드(EAS)를 만들 때 붙인다 (TASKS 34b). 광고가 끝나거나 실패하면 resolve한다
export async function showInterstitialAd(): Promise<void> {
  // 아직 광고 없음
}
