# 진행 메모

작업이 끝날 때마다 아래에 날짜와 함께 3줄 이내로 남긴다.
(한 일 / 막힌 점 / 다음에 알아야 할 것)

## 2026-12-08 · 1번 기본 구조 정리
- 한 일: src/api, src/games, src/screens 폴더와 폴더별 역할 README 추가(components는 기존). 템플릿의 타입 오류(app-tabs.web.tsx)와 lint 오류(use-color-scheme.web.ts)를 고침. `npx expo lint`가 eslint, eslint-config-expo를 devDependency로 자동 설치함.
- 막힌 점: `expo-env.d.ts`가 없으면 tsc가 CSS import에서 실패함(gitignore 대상, `npx expo start` 시 자동 생성).
- 다음: 라우트는 src/app(Expo Router)에 두고 화면 본체는 src/screens에 둔다. 템플릿 화면(index/explore, 탭)은 2번 런처 작업 때 교체.

## 2026-12-08 · 2번 런처 화면
- 한 일: 템플릿 탭(Home/Explore)을 Stack으로 바꾸고 첫 화면을 런처로 교체. 게임 카드 2열 목록과 잠금 배지(🔒 필요 등급) 표시, 데이터는 `src/screens/launcher/mock-games.ts` 목업.
- 막힌 점: 없음. 스타일은 Tailwind(NativeWind) 미설치라 StyleSheet와 기존 테마를 사용.
- 다음: 카드를 눌러도 아직 이동하지 않음(3번에서 틱택토 연결). 잠금 값은 목업의 `locked`라서 4번에서 등급 기반 계산으로 교체.
