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

## 2026-12-08 · 3번 틱택토
- 한 일: `src/games/tic-tac-toe`(규칙 logic.ts, AI ai.ts, 화면)과 공통 게임 화면 `/game/[id]` 추가. AI 대전/2인 대전 둘 다 지원, 런처의 열린 카드를 누르면 이동. 게임 목록은 `src/games/catalog.ts`로 분리.
- 막힌 점: 컴포넌트를 변수로 꺼내 그리면 React Compiler 린트(static-components)에 걸려서 registry를 "그리는 함수" 방식으로 바꿈.
- 다음: AI는 이기기>막기>가운데>모서리 순의 보통 난이도(완벽하지 않음). 잠긴 카드는 아직 눌러도 반응 없음(4번에서 처리). 테스트 도구(Jest)는 아직 없음.

## 2026-12-08 · 4번 잠금 로직
- 한 일: 게임별 최소 등급(minTier)과 `canPlayGame`(src/games/access.ts)으로 잠금 계산. 런처 표시와 게임 화면 진입 둘 다 같은 함수로 확인(주소로 직접 들어와도 잠김). 등급은 `src/api/subscription.ts`의 목업 값.
- 막힌 점: 없음. 무료 사용자의 "1스테이지 맛보기"는 스테이지가 있는 게임이 아직 없어 미구현.
- 다음: 런처의 개발용 등급 버튼(`__DEV__`에서만 보임)으로 등급 전환 확인. RevenueCat 연동 시 `src/api/subscription.ts`의 조회/구독 함수만 교체.

## 2026-12-08 · 5번 체험 상태 표시
- 한 일: `src/utils/trial.ts`(종료=시작+7일, 날짜 기준 남은 일수, 종료일 당일 D-Day)와 런처 상단 배지(D-1, D-Day는 빨간색) 추가. 시작일은 `src/api/subscription.ts`의 고정 목업(2026-12-04 15:30 → 12/11 종료).
- 막힌 점: 없음. 체험 중 등급(전체 이용)과 마지막 날 3버튼 안내는 이번 범위 밖이라 미구현.
- 다음: 남은 일수는 런처가 열릴 때와 앱이 다시 앞으로 나올 때(AppState) 계산. 목업 체험은 12/11 15:30 이후 끝나 배지가 사라지므로 그 뒤엔 날짜를 바꿔서 확인. 체험 시작일 저장 위치는 2단계에서 결정.

## 2026-12-09 · 6번 아이폰 Expo Go 확인 (1단계 완료)
- 한 일: 아이폰 Expo Go에서 런처, 체험 배지(D-2), 등급별 잠금, 잠금 안내, 틱택토(AI/2인) 동작 확인. tsc, lint, expo-doctor(20/20) 통과.
- 막힌 점: Expo Go 접속에 PC(`npx expo login`)와 Expo Go 앱 모두 Expo 계정 로그인이 필요했음. PC 메모리가 부족하면 백그라운드 개발 서버가 꺼질 수 있음.
- 다음: 2단계(Supabase 로그인, RevenueCat 연동과 개발용 빌드 전환, 퍼즐·카드 게임). 시작 전 SPEC.md의 "결정 필요" 항목(가격, 로그인 수단, 퍼즐·카드 종류)을 먼저 정해야 함.

## 2026-12-10 · SPEC 결정 반영
- 한 일: SPEC.md에 로그인(애플, 구글), 출시 순서(앱스토어 먼저), 요금 구조(1차 무료+프리미엄 월 2,900원 → 2차 베이직 추가) 반영.
- 막힌 점: 없음. 코드는 3단계 등급(무료/베이직/프리미엄) 구조를 그대로 둠(2차에서 다시 사용).
- 다음: RevenueCat 연동 시 프리미엄 구독 = 전체 이용으로 연결하고, catalog.ts의 등급을 SPEC에 맞춤(카드 'free', 퍼즐·러너 'premium').

## 2026-12-10 · 퍼즐/카드 종류 결정
- 한 일: SPEC.md에 카드=짝 맞추기(무료), 퍼즐=불 끄기 퍼즐(프리미엄, 스테이지제) 반영. 다른 후보도 기록.
- 막힌 점: 없음. 코드(catalog.ts)는 아직 이전 배치(퍼즐 무료, 카드 베이직)라 SPEC과 다름.
- 다음: 두 게임 구현 작업을 TASKS.md에 추가할 때 catalog.ts의 이름·설명·등급도 함께 수정.

## 2026-12-11 · 7번 다국어 기반과 설정 화면
- 한 일: `src/i18n`(직접 만든 번역 사전, ko/en/ja/zh-Hant, 기본 영어)으로 모든 화면 문구 이동, 런처 ⚙️ → 설정 화면 언어 선택(기기 설정 따르기 + 4개 언어, `src/storage`의 expo-sqlite/kv-store에 저장). expo-localization, expo-sqlite 설치, app.json에 supportedLocales.
- 막힌 점: 새 라우트를 추가하면 개발 서버를 켜야 라우트 타입이 갱신되어 tsc가 통과함. 간체 중국어 기기는 지원 언어가 아니라 영어로 표시.
- 다음: 새 문구는 en.ts에 키를 추가하면 다른 3개 언어에 빠진 키가 타입 오류로 드러남. 일본어·중국어는 초안이라 출시 전 원어민 검수 필요.

## 2026-12-11 · 8번 게임 목록 정리와 스테이지 공통 타입
- 한 일: 출시 5개 구성으로 SPEC·TASKS 변경(무료+베이직 월 3,900원, 프리미엄은 6번째 게임부터). catalog.ts를 맞춤(틱택토·짝 맞추기 무료, 불 끄기·러너·비행기 슈팅 베이직, RPG 프리미엄), 4개 언어 이름 추가. `src/games/stages.ts`에 스테이지 정의, 별 1~3개 계산(값이 작을수록 좋음), 최고 기록 비교, 목록 검사 추가.
- 막힌 점: 없음.
- 다음: 게임 id(`memory-match`, `lights-off`, `sky-shooter` 등)와 스테이지 id는 기록 저장 키라 바꾸지 않는다. RPG는 `hidden: true`로 숨김(런처·주소 모두), 공개할 때 지우면 됨. 13번에서 액션 게임 그리기 라이브러리 결정.

## 2026-12-11 · 9번 효과음·진동·배경음 공통 기능
- 한 일: `src/feedback`(playSound, vibrate, useBackgroundMusic)과 설정 화면 효과음·배경음·진동 스위치(기기에 저장, 기본 켬) 추가. 소리 12개(효과음 11 + 배경음 1)는 `scripts/generate-sounds.js`에서 코드로 합성해 `assets/sounds`에 포함. expo-audio, expo-haptics(+필수 짝 expo-asset) 설치.
- 막힌 점: 아이폰 실기 소리·진동은 아직 못 들어봄(18번에서 확인). iOS 번들 빌드에서 wav 포함은 확인. expo-doctor의 버전 차이 경고는 이전부터 있던 것.
- 다음: 무음 스위치를 켜면 소리 안 남, 다른 앱 음악과 함께 재생. 배경음은 화면이 있는 게임에서만 재생. 효과음은 소리마다 플레이어 1개라 같은 소리가 겹치지 않음(슈팅 연사 때 필요하면 여러 개로).

## 2026-12-11 · 기능별·게임별 모듈화 (사용자 요청)
- 한 일: src/feedback을 역할별 파일로 분리(settings, sound-set, common-sounds, haptics, music, start), 소리 생성 스크립트를 scripts/sounds/(synth·music·wav·common·games/<게임>.js)로 분리, 게임 5개 각각 배경음 작곡, 소리 파일을 assets/sounds/common·games/<게임>/로 이동. 설정 화면과 틱택토 화면도 조각별 파일로 나눔. CLAUDE.md 구조 원칙에 추가.
- 막힌 점: 없음. 배경음 5곡 합계 약 3.9MB(wav). 앱 크기가 문제되면 길이 단축이나 압축 형식 검토.
- 다음: 게임별 효과음은 `src/games/<게임>/sounds.ts`에서 createSoundSet으로 만들고 useSoundSet으로 화면 동안만 불러 둔다. 배경음은 registry.tsx에 music으로 등록.

## 2026-12-11 · 10번 짝 맞추기 게임
- 한 일: `src/games/memory-match`를 역할별 파일(stages, deck, logic, feedback, sounds, use-memory-match, card/board/stage-picker/clear-panel 화면 조각)로 만듦. 판 6개(4x3~6x6), 시도 횟수로 별 1~3개, reanimated로 카드 뒤집기·짝 맞춤 튀어 오르기·클리어 패널과 별 등장, 효과음·진동·전용 배경음 연결.
- 막힌 점: 아이폰 실기 확인은 아직(18번). 완벽한 기억력 시뮬레이션(판마다 1000회)으로 규칙과 별 기준을 확인함(별 3개 83~100%).
- 다음: 스테이지는 지금 게임 안 칩으로 고름(16번 스테이지 선택 화면 전까지). 클리어 기록 저장은 17번. 카드 그림은 이모지 임시.

## 2026-12-12 · 게임 화면 상단 가림·튕김 수정
- 한 일: iOS 26 투명 헤더(SDK 58 기본) 밑으로 내용이 들어가던 문제를 게임 화면만 배경색 불투명 헤더로 해결. 공통 틀 `src/games/game-layout.tsx`(상단 고정 + 판 영역만 스크롤, 짧으면 안 튕김)에 틱택토·짝 맞추기를 올림. 웹 확인용 `src/storage/index.web.ts`(localStorage) 추가.
- 막힌 점: 아이폰 실기에서 스크롤·튕김은 아직 확인 못 함. 설정 화면은 ScrollView에 contentInsetAdjustmentBehavior="automatic"으로 해결(헤더는 투명 유지).
- 다음: 새 게임 화면은 GameLayout의 top(고정)과 children(스크롤)으로 나눠 만든다.

## 2026-12-12 · 짝 맞추기 제한 시간과 차례대로 스테이지 열기 (사용자 요청)
- 한 일: 스테이지별 제한 시간(4x3 30초, 4x4 45초, 5x4 65초, 6x4 80초, 6x5 100초, 6x6 120초, 사용자 테스트로 조정, 첫 카드부터 시작, 10초 이하 빨간색), 시간 초과 시 실패 패널·소리·진동과 다시 도전. 앞 스테이지를 깨야 다음 칩이 열림(🔒 표시). 공통 모듈 `src/games/use-countdown.ts`(앱 백그라운드면 멈춤), `src/games/stage-progress.ts`(앱 실행 중에만 기억), stages.ts에 isStageUnlocked·getStartStage 추가.
- 막힌 점: 제한 시간 값은 사용자가 테스트 후 다시 정하기로 함(memory-match/stages.ts의 timeLimitSeconds).
- 다음: 17번에서 stage-progress.ts만 기기 저장으로 바꾸면 클리어 기록이 앱을 껐다 켜도 남는다.

## 2026-12-12 · 스테이지 최고 별과 별 합계 표시 (사용자 요청)
- 한 일: `stage-progress.ts`를 클리어 여부 대신 스테이지별 최고 기록(별, 시도 횟수)으로 바꿈. 탭마다 ★★☆, 탭 줄 왼쪽에 ⭐ 합계/최대 배지. 다른 스테이지 게임도 쓸 수 있게 `src/games/ui/`(stage-stars, star-total)와 stages.ts의 getStarTotals로 분리.
- 막힌 점: 기록은 앱 실행 중에만 남음(17번).
- 다음: 불 끄기 등 다른 스테이지 게임도 useStageResults와 ui 조각을 그대로 쓴다.

## 2026-12-14 · 11번 불 끄기 퍼즐
- 한 일: `src/games/lights-off`를 역할별 파일(logic, solver 최소 횟수 계산, puzzle 거꾸로 눌러 생성, seeded-random, stages, feedback, sounds, use-lights-off, light-cell/board-view/status-bar/goal-banner/reset-button 화면 조각)로 만듦. 스테이지 30개(3x3 6 → 4x4 8 → 5x5 8 → 6x6 8), 최소 횟수면 별 3개·1.5배(최소 +2) 안이면 별 2개, 켜짐/꺼짐 색·눌림 효과, 클리어 물결, 효과음(lightOn/lightOff)·진동, 판 위 노란 목표 안내("노란 불을 모두 끄세요!"와 규칙), "처음부터" 버튼. 짝 맞추기의 스테이지 탭·클리어 패널·결과 패널 틀을 `src/games/ui/`로 옮겨 함께 씀(공통 문구는 `stages.*` 키).
- 막힌 점: 없음. 웹에서 1~2스테이지 클리어·별·다음 스테이지 열림 확인, 아이폰 실기 확인은 18번. 생성기는 30개 스테이지의 재현성과 최소 풀이를 스크립트로 검증함.
- 다음: 문제는 스테이지 id를 시드로 만들므로 puzzle.ts·seeded-random.ts를 바꾸면 같은 id의 배치가 바뀐다(기록과 어긋남). 무료 1스테이지 맛보기는 16번.

## 2026-12-14 · 12번 틱택토 재미 요소
- 한 일: 놓을 때 X·O가 튀어나오고, 이기면 승자 색 선이 이긴 줄 위에 그어진 뒤 세 칸이 차례로 튀어 오름(cell-view, win-line, win-line-geometry로 분리). 효과음 placeX·placeO·draw를 추가하고 이기면 공통 clear, AI에게 지면 fail을 냄(feedback.ts). 진동은 놓기 selection(AI는 light), 이김 success·짐 error·무승부 warning.
- 막힌 점: 없음. 웹에서 가로·대각선 승리 선과 AI 대전 동작을 확인했고, 아이폰 소리·진동 확인은 아직.
- 다음: 움직임 시간 값은 constants.ts(MARK_POP_MS, WIN_LINE_DRAW_MS, WIN_CELL_STEP_MS). AI 수 두기는 setState 안이 아니라 effect에서 해서 소리를 한 번만 냄.

## 2026-12-14 · 효과음이 가끔 안 나는 문제 (사용자 제보)
- 한 일: `src/feedback/sound-set.ts`에서 iOS seekTo(0)가 허용 오차 무한대·비동기라 끝난 플레이어가 되감기 전에 play()되어 소리가 빠지던 것을, 오차 0으로 되감은 뒤 재생하도록 고침(모든 게임 효과음에 적용).
- 막힌 점: 원인은 expo-audio iOS 구현(AudioPlayer.swift seekTo)을 읽고 찾음. 고친 뒤 실기 확인 필요.
- 다음: 같은 소리는 플레이어 1개라 아주 빠르게 연타하면 앞 소리가 끊기고 처음부터 다시 난다(슈팅 연사 때 여러 개로 검토).

## 2026-12-14 · 틱택토·짝 맞추기·불 끄기 배경음 제거 (사용자 결정)
- 한 일: 세 게임은 배경음 없이 효과음만 쓰기로 함. 소리 스크립트의 music, sounds.ts의 *_MUSIC, bgm.wav 3개(약 2.6MB)를 지우고 registry.tsx에서 music: null. SPEC.md 재미 요소에 결정 기록.
- 막힌 점: 틱택토 곡을 밝게 바꾸고 후보 3곡도 만들어 봤지만 두 게임 모두 배경음이 어울리지 않는다는 판단.
- 다음: 배경음은 액션 게임(러너·비행기 슈팅)만. 설정의 배경음 스위치는 그대로 둔다.

## 2026-12-14 · 13번 액션 게임 공통 기반
- 한 일: 사용자 결정으로 Skia(@shopify/react-native-skia 2.14.0, Expo Go 포함) + 코드로 그리기. `src/games/action/`에 게임 반복(useFrameCallback, dt 최대 1/20초), 충돌 판정, 터치 입력(드래그·누름), 세계↔화면 크기 맞추기, 일시정지(백그라운드 자동), Skia 캔버스와 개발용 시험 화면(러너 자리) 추가. 앱 최상단에 GestureHandlerRootView.
- 막힌 점: Skia 웹은 시작 구조 변경이 필요해 액션 게임은 웹에서 안내만 표시(게임 반복은 웹에서도 돌아 충돌·사건 전달은 확인). iOS 번들 빌드 통과, 아이폰 실기 확인은 사용자 몫.
- 다음: 게임마다 world/step/draw/화면으로 나눈다. step·draw는 worklet이라 그 안에서 React·JS 함수를 직접 부르지 말고 events로 넘긴다. 시험 화면은 14번에서 러너로 교체.

## 2026-12-15 · 14번 러너
- 한 일: 사용자 결정으로 하트 3개(부딪힌 횟수로 별, 3회면 실패)와 2단 점프. `src/games/runner`를 physics, stages(코스 8개), course(시드로 장애물 배치), world, step·particles(worklet), draw-scenery/obstacles/runner/effects, feedback, sounds, use-runner, hud, start-hint, runner-game으로 나눔. 부딪히면 흔들림·흙먼지·깜빡임, 클리어하면 결승 깃발·색종이, 2단 점프 효과음 추가. 실패 패널을 `games/ui/fail-panel`로 공통화, 난수를 `games/seeded-random.ts`로 옮김, 별 기준 0 허용. 개발용 시험 화면은 지움.
- 막힌 점: 없음. 내다보는 봇(반응 3프레임 지연)으로 8개 코스 모두 부딪힘 0회 클리어 확인, iOS 번들 빌드 통과. 아이폰 실기 확인 필요.
- 다음: 속도·간격·장애물 크기는 runner/stages.ts와 physics.ts에서 조정. 코스 배치는 스테이지 id가 시드라 course.ts를 바꾸면 같은 코스도 배치가 바뀐다. 배경음(F-G-Em-Am 140BPM)은 그대로라 들어 보고 결정.

## 2026-12-15 · 언어 추가 (TASKS 밖 요청)
- 한 일: `src/i18n/locales`에 id·ar·fr·tr·it·es·pt 파일을 하나씩 추가(포르투갈어는 브라질식 표현 하나로), languages.ts에 등록, 기기 언어 코드 대응표(안드로이드 'in'→id) 추가, app.json supportedLocales와 SPEC·TASKS의 언어 목록 갱신. 아랍어는 사용자 결정으로 화면 배치는 그대로 두고 ThemedText의 글자 방향만 rtl로 바꿈.
- 막힌 점: 없음(tsc·lint 통과). 7개 언어 모두 초안 번역이라 출시 전 원어민 검수가 필요함.
- 다음: 새 언어는 locales/<코드>.ts 하나와 languages.ts 등록 몇 줄, app.json만 고치면 된다. 아랍어 화면은 아이폰 실기에서 정렬을 확인할 것.

## 2026-12-15 · 설정을 모달로 변경 (TASKS 밖 요청)
- 한 일: `/settings` 페이지를 없애고 런처 ⚙️가 `SettingsModal`을 띄우게 함. 첫 화면은 아이콘 칸(일반 설정·언어), 누르면 같은 창이 하위 창으로 바뀜(뒤로·닫기). 언어는 2칸 체크 상자 + 확인을 눌러야 적용. `screens/settings`를 modal·panel·menu·general-settings·language-settings로 나눔, 문구 4개(general·confirm·back·close)를 11개 언어에 추가.
- 막힌 점: 없음(tsc·lint 통과). 아이폰에서 모양 확인 필요.
- 다음: 설정 항목(구독 해지, 로그아웃 등)은 settings-menu.tsx의 MENU_ITEMS에 한 줄 + 하위 창 파일 하나 + settings-modal의 분기로 추가.

## 2026-12-15 · 15번 비행기 슈팅
- 한 일: 사용자 결정으로 하트 3개(러너와 같은 별 기준), 스테이지 6개(보스 대포형·회전형·쌍포형을 4~6에서 강하게 재등장), 일반 적과 보스 모두 사격. `src/games/sky-shooter`를 physics, stages, waves(시드 배치), world, player, enemies, boss, bullets, combat, step, draw-scenery/player/enemies/boss/bullets/effects, feedback, sounds, use-sky-shooter, sky-shooter-game으로 나눔. 러너의 조각 효과·시작 안내·하트 상태 줄을 `action/`으로 공통화, `fillPolygon` 추가, 보스 경고음 추가.
- 막힌 점: 없음. 시뮬레이션: 한 판 37~58초, 피하는 봇은 6개 모두 0회 클리어, 가만히 있으면 2~23회 맞음. iOS 번들 통과, 아이폰 실기 확인 필요.
- 다음: 난이도는 sky-shooter/stages.ts(무리 수·간격·사격 간격·보스 체력)와 physics.ts에서 조정. 발사음은 2번에 1번만 낸다(SHOOT_SOUND_EVERY). 스테이지 id(`sky-1`~`sky-6`)는 기록 저장 키.

## 2026-12-15 · 15번 비행기 슈팅 보강 (사용자 의견: 밋밋하고 쉬움)
- 한 일: 스테이지 8개(8은 최종 보스 요새), 내 총알 720→480, 적 총알 210~280으로 빠르게, 정찰기 무리 8가지(곡선 진입·집게·대각선·S자·한 바퀴 등, `formations.ts`), 새 적 돌진기·저격기(`enemy-behaviors.ts`), 보스 단계별 공격 변경(`boss-patterns.ts`), WARNING 글자·충격파 고리(`action/rings.ts`)·파편·총구 불꽃·속도선. 파워업은 사용자가 선택하지 않음.
- 막힌 점: 없음. 시뮬레이션: 한 판 39~64초, 반응 0.15초 봇이 1~2 무피격, 3~7 2~3회, 8 4회 맞음. iOS 번들 통과, 실기 확인 필요.
- 다음: 난이도는 stages.ts(사격 간격·총알 속도·보스 체력)에서 조정. 스테이지 id `sky-1`~`sky-8`은 기록 저장 키.
- 추가 조정(적 총알 적음 의견): 일반 적 사격 간격 1.6~2.4 → 1.1~1.9초, 정찰기도 1스테이지부터 쏨, 첫 발을 일찍, 지그재그기 2갈래, 포대기는 내려오면서도 쏨, 돌진기는 돌진할 때 한 발. 보스 전 일반 적 사격이 초당 0.2~2.6발 → 1.9~4.5발.
- 보스 딜레이 제거(사용자 의견): 자리를 잡는 순간 첫 공격(전에는 1.1~1.9초 동안 쏘지 않고 맞기만 함), 단계가 바뀔 때 1초 쉬던 것을 없애고 바로 새 공격. 시뮬레이션으로 둘 다 1프레임 안에 첫 총알 확인.
- 보스전 부하(사용자 의견): 2스테이지부터 보스가 자리를 잡은 2.5초 뒤부터 작은 무리(2~3대)가 나옴. 간격 5.5초(2) → 3.2초(8), 종류는 정찰기 → 지그재그·돌진기·저격기 순으로 늘어남(stages.ts의 boss.minions, 모양은 formations.ts의 createMinionFormation). 보스전 중 화면의 적은 최대 3대.

## 2026-12-16 · 비행기 슈팅 중간 보스
- 한 일: 적 종류 `elite`(체력 6, 금색 큰 기체와 체력 칸) 추가. 화면에 들어오는 순간 첫 발(시뮬레이션 0ms), 부채꼴 5발과 조준 일렬탄 3발을 번갈아, 9초 버티며 좌우로 흔들리다 퇴장. 등장은 stages.ts의 `elites`(2~3: 1마리 1번, 4: 2마리, 5: 1→2, 6: 2→2, 7: 2→3, 8: 3→3), 무리 사이에 고르게 끼우고 뒤 무리는 4초 쉬었다 나옴(waves.ts). 격추 시 큰 폭발·고리·흔들림·진동.
- 막힌 점: 없음. 한 판 39~72초, 반응 0.15초 봇 기준 1스테이지 1회, 2~4 4~6회, 5~8 7~14회 맞음. iOS 번들 통과, 실기 확인 필요.
- 다음: 중간 보스 체력·사격은 physics.ts의 `ENEMY_KINDS.elite`, `ELITE_*`, enemy-fire.ts에서 조정.
- 중간 보스 체력 6 → 8, 8스테이지 보스전에 보스가 자리 잡고 5초 뒤 중간 보스 1마리 추가(stages.ts의 boss.eliteAt, 자리는 formations.ts의 createBossFightElite). 부하 배치는 그대로.

## 2026-12-16 · 비행기 슈팅 점수제·별 5개·다시하기 3번
- 한 일: 점수(scoring.ts, 때리기 +10·격추 보너스·맞으면 -500), 기본 점수 대비 별 5개(95%·85%·65%·45%), 다시하기 3번(retries.ts, 다 쓰고 실패하면 기록 초기화 후 1단계). 공통 별 시스템을 별 수·기록 방향(클수록 좋음)·기록 초기화를 받도록 넓힘(다른 게임은 그대로 3개). 하트 줄 아래 점수·다시하기 줄, 결과·게임 오버 패널, 11개 언어 문구.
- 막힌 점: 없음. 시뮬레이션: 완벽 조준 봇 100~107%(부하 보너스로 100% 넘음), 반응 늦은 봇 69~96%. 다시하기 횟수는 진행 기록처럼 앱이 켜져 있는 동안만 기억.
- 다음: 17번(기기 저장) 때 다시하기 횟수도 함께 저장. 앱을 나가서 실패를 피하는 경우는 아직 막지 않음.
- 태국어(th) 추가: locales/th.ts, languages.ts 등록(설정 표시 'ไทย', 기기 언어 th 자동 선택), app.json 지원 언어. 번역은 초안이라 출시 전 원어민 검수 필요.

## 2026-12-17 · 비행기 슈팅 12스테이지 확장 (15-1, 1단계)
- 한 일: 9~12스테이지(난이도 단계마다 5% 안팎 상승), 새 적 방패기(방패 6·몸체 4, 가운데 ±13 막음)·기뢰(4.5초 또는 화면 60% 높이에서 10발로 터짐, 부수면 6발), 깊은 밤 배경(scenery: 'midnight'), 보스전 중간 보스를 bossElites {at, count}로 바꿔 12스테이지 2마리. 점수 보너스 방패기 250, 기뢰 150.
- 막힌 점: 없음. 9~12 보스는 아직 기존 보스 강화판(임시). 반응 늦은 봇 9~12에서 13~18회 맞음(8스테이지 16회), 10스테이지는 쌍포형 체력 220이라 92초로 김.
- 다음: 레이저형(9) → 모함형(10) → 분열형(11) → 최종 요새 강화판(12) 순서로 새 보스.
- 한 일(15-1 레이저형): boss-laser.ts에 조준 0.55초→경고 0.9초(깜빡이는 선)→발사 0.7초. 1단계 가운데 1줄, 2단계 ±62 두 줄 중 한 줄이 내 비행기를 겨눔. 레이저 중에는 다른 공격 쉼, 그 사이 부채꼴·조준 연사. 효과음 laserCharge·laserFire 추가, 9스테이지 보스로 넣음(체력 200, 간격 0.9초).
- 다음: 모함형(10) → 분열형(11) → 최종 요새 강화판(12). 시뮬레이션은 NODE_OPTIONS로 __DEV__ 전역을 정의해야 stages.js가 읽힌다.
- 한 일(15-1 모함형): boss-carrier.ts. 포대 2개(각 30)가 남아 있으면 몸체가 보호막으로 총알을 막고, 둘 다 부수면 2단계(원형·넓은 부채꼴). 격납고에서 정찰기 2대(5.5초마다) → 2단계 돌진기 2대(4.5초마다). 포대 파괴 +300, 10스테이지 보스(몸체 150, 보스전 부하 5초 간격). 반응 늦은 봇 보스전 8~10회 맞음(9: 4~5, 12: 11~14).
- 모함형 보호막을 알아보기 쉽게: 크고 진한 방울과 두꺼운 테두리, 막힐 때 하얗게 번쩍임과 물결, 포대에 노란 조준 표시, 자리 잡을 때와 보호막에 80발 막힐 때마다 안내 띠(skyShooter.carrierHint, 12개 언어).
- 한 일(15-1 분열형·보스 모듈화): 보스를 bosses/ 폴더로 나눔(보스마다 <보스>.ts 동작 + <보스>-draw.ts 그리기, 공통 patterns·types·draw-shared, 종류별 분배 dispatch·draw). 포대·분열 조각은 boss.parts(BossPart)로 통일, 보스 충돌은 boss-combat.ts, 폭발 효과는 combat-effects.ts. 분열형(11스테이지, 체력 200): 절반에서 두 조각(청록 조준 3갈래·주황 원형 8발), 하나 남으면 3단계, 조각 파괴 +500.
- 다음: 최종 요새 강화판(12). 시뮬레이션 build.js가 bosses/ 폴더도 읽도록 고침. 새 보스를 넣을 때는 bosses/에 두 파일을 만들고 dispatch.ts·draw.ts·physics(BossKind, BOSS_SIZES)에 등록.
- 한 일(15-1 최종 요새 강화판): bosses/citadel.ts·citadel-draw.ts (12스테이지, 체력 320, 4단계). 1~3단계는 요새 공격 그대로, 4단계는 양쪽 레이저 2줄 + 부채꼴·탄막 벽, 레이저 중에도 3갈래 나선. 검보라 선체·금색 왕관·포대 분홍 수정. 8스테이지 요새는 그대로. 반응 늦은 봇 보스전 12~13회(12스테이지가 가장 어려움), 한 판 82초.
- 15-1 완료(아이폰 확인). DEV_UNLOCK_ALL_STAGES는 false로 돌림(개발 중 확인할 때만 true). 다음은 16번.
- 한 일(러너 개편 1단계): 숙이기(controls.ts: 누른 뒤 0.07초 안에 아래로 22 밀면 숙이기, 아니면 점프 / player.ts: 공중에서 밀면 빠르게 떨어진 뒤 숙임), 동전(coins.ts: 장애물마다 알맞은 점프 길을 따라 아치 + 땅 위 줄)과 점수(동전 +10, 부딪힘 -50), 별 5개. 점수 별 계산은 공통 src/games/score-stars.ts로 옮겨 비행기 슈팅과 함께 씀. 효과음 coin·slide.
- 다음: 러너 새 장애물 5종(새·가로대·구덩이·통·가시) → 16코스·조합·4구간 배경 → 균형.
- 한 일(러너 2단계): 새 장애물 — 높게·낮게 나는 새, 가로대(숙이기), 구덩이·넓은 구덩이(빠지면 하트 잃고 튕김), 굴러오는 통, 가시 바닥·긴 가시 바닥. 판정·움직임은 obstacles.ts, 그리기는 draw-ground-obstacles/draw-air-obstacles/draw-pits로 분리. 가시·넓은 구덩이 길이는 속도에 맞춤(physics SPEED_WIDTHS). 확인용으로 코스 4~8에 임시 배치, DEV_UNLOCK_ALL_STAGES(러너) 켜 둠 → 3단계에서 16코스로 다시 짬.
- 한 일(러너 3단계): 16코스(stages.ts 표, 4구간 day/sunset/night/snow, 25→60초, 코스 안 10% 가속 pace.ts), 조합 패턴(patterns.ts)·만나는 곳 기준 배치(meeting.ts, course.ts), 구간 배경(scenery-themes.ts, draw-sky-extras.ts). 넓은 상자도 속도 기준 폭. 시뮬: 완벽 봇 16코스 모두 0회·동전 100%, 타이밍 흔들림 봇(σ0.08) 평균 부딪힘 0.6→2.3회.
- 한 일(러너 3단계 수정): 난이도 상향(속도 270→405, 쉬는 시간·조합 간격 축소), 하늘 동전 변칙(장애물 없는 곳 공중 동전, 한 번 점프 장애물 일부는 2단 점프 높이 동전) → 장애물만 피하면 55~83%(별 2~3개). 구덩이는 빠지면 바로 실패(하트 무관, 전용 실패 문구 12개 언어).
- 한 일(러너 구름 구간): 밟는 면 구조(terrain.ts: 땅·구름, 위에서만 밟힘, 끝에서 0.08초 여유 점프), 구름 점프 구간(sky-section.ts: 물 위 구름, 물에 빠지면 바로 실패, 3코스부터 1→4구간), 물고기(5코스부터, 한 번 점프 길을 막아 2단 점프 필요), 움직이는·무너지는 구름, 스프링 발판(4코스부터), 새 떼 조합. 뛴 길 계산 trajectory.ts, 그리기 draw-clouds/draw-water. 완벽 봇 16코스 모두 통과·동전 100%.
- 한 일(러너 높낮이 지형): 땅 조각 구조(ground.ts), 계단(feature-steps: 턱에 부딪히면 하트 1개 잃고 위로), 오르막·내리막(feature-slope, 속도 0.75~1.25배), 돌기둥 구간(feature-pillars, 틈에 빠지면 실패, 돌 발판), 돌덩이, 화면 위아래 따라가기(camera.ts), 지형 그리기(draw-ground). 구름 구간도 땅 높이 기준. 완벽 봇 16코스 통과·동전 100%.
- 다음에 알 것: 지형 빈도는 stages.ts TERRAIN_ROWS, 타이밍 여유는 jumpWindow(1→0.7). 지형이 시간을 차지해 땅 위 장애물이 줄었고, 필요한 점프만 해도 별 4~5개라 점수 차이가 작다.
- 러너 수정: 구덩이·물 안에서 발이 주변 땅보다 낮아지면 턱 벽 판정(하트 −1, 턱 위로)이 먼저 걸려 실패가 안 되던 버그 → 구멍 위 공중에서 벽에 닿으면 바로 실패(player.ts).
- 러너 하늘 동전 모양 3가지(sky-coins.ts): 아치·지그재그(땅 동전↔꼭대기 동전)·하나씩(높이 제각각). 모양마다 다 줍는 뛰는 계획을 같이 정해 만점 가능(봇 16코스 100%). 경로 도구는 coin-paths.ts로 분리, 코스 첫 칸은 절반만큼 밀어 출발선 뒤로 넘지 않게.
- 러너 동전 → 간식: 사탕 10(땅·장애물 길)·체리 20(하늘 한 번 점프)·딸기 30(하늘 2단 점프, 장애물 위 높은 길). 점수표 scoring.ts TREAT_POINTS, 그림 draw-coins.ts, 하늘 과일 7초마다 보장(course.ts). 구간 위주 코스(12·15)는 과일 비중이 작음.
- 러너 구간 하나 짧게: 구름 최대 3~4개, 흙기둥 최대 4개(구간 3~7초, 전엔 최대 10초). 늘어난 땅 시간은 장애물·하늘 과일로 채워짐. 난이도 보정으로 타이밍 여유 16코스 70%→60%(jumpWindow).
- 러너 사탕만 먹어도 고득점 문제: 사탕 간격은 그대로, 장애물을 늘림(쉬는 시간 -30%, 조합 확률 +0.15, 계단·비탈 확률 -40%). 과일 무시 봇 60~91%(대부분 별 3개).
- 러너 개편(14-1) 마무리: SPEC·TASKS 갱신, 개발용 코스 잠금 해제 끔(DEV_UNLOCK_ALL_STAGES). 다음은 16번(스테이지 선택 화면과 무료 1스테이지 맛보기).
- 16번 완료: 따로 된 스테이지 선택 화면은 사용자가 별로라 해서 지우고 탭 줄 유지. 불 끄기는 무료로, 맛보기는 catalog trialStages(러너 5, 비행기 슈팅 4), 판단은 access.ts canEnterGame·canPlayStage.
- 게임 화면이 StageSession(stage-session.tsx)으로 등급을 넘기고, 탭(stage-picker)·게임 훅 selectStage·시작 스테이지(stage-start.ts)가 확인. 막히면 구독 안내 창(components/subscribe-guide-modal.tsx, 닫기만, 29번에서 결제 연결).
- 다음: 17번(기기에 진행 기록 저장).
- 17번 완료: 스테이지 기록을 기기에 저장(stage-progress-storage.ts, 키 progress.<게임 id>, 손상된 값은 버림), 비행기 슈팅 다시하기 횟수도 저장(skyShooter.retriesLeft). 저장소는 7번의 src/storage(expo-sqlite kv-store) 그대로.
- PC에서 저장 → 새로 실행 → 읽기, 게임 오버 초기화, 손상 데이터 무시를 확인. 아이폰에서 껐다 켜도 남는 것 확인. 다음: 18번(아이폰 전체 확인).
- 18번 완료: 아이폰 Expo Go에서 다섯 게임, 소리·진동, 맛보기 잠금(러너 5·비행기 슈팅 4), 기록 저장, 12개 언어를 확인 목록대로 확인. 다음: 18-1 방울 게임 기획(스테이지 수·무료 스테이지 수 질문 필요).
- 18-1 완료: 버블 해달(가칭) 기획을 SPEC에 정리(해달, 버튼 4개, 20스테이지·5마다 보스, 1~5 무료). 18-2를 a~e 다섯 단계로 나눔. 다음: 18-2a.
- 18-2a(진행 중): 버블 해달 바탕. bubble-otter/ 폴더(physics·levels·tiles·world·otter·step·draw-*·control-pad·use-bubble-otter), 공통 버튼 action/ui/hold-button.tsx(버튼마다 제스처라 동시 누르기 가능), TouchInput에 left·right·jumpPresses·shootPresses 추가. 아이폰 확인함.
- 18-2b 완료: 방울 bubbles.ts(쏘기 4칸 날아가다 떠오름, 7초 뒤 저절로 터짐, 최대 8개, 간격 0.28초)·bubble-touch.ts(위에서 밟으면 튀어 오름, 몸에 닿으면 터짐, 쏜 뒤 0.35초는 안 터짐)·draw-bubbles.ts. 아이폰 확인함.
- 18-2c 완료: 꽃게·해파리(enemies.ts), 가두기·잡기·연쇄·빠져나오기(capture.ts), 간식(treats.ts), 맞기(damage.ts), 클리어(round.ts), 몸 물리 공통(body.ts), 점수(scoring.ts: 가두기10·잡기100/150·간식50/80·연쇄·맞음-50), 확인용 1스테이지(stages.ts). 아이폰 확인함.
- 18-2d 완료: 해변 1~5(levels.ts 판 5개, stages.ts), 대왕 소라게 보스(boss.ts·spikes.ts·boss-combat.ts·draw-boss.ts: 체력 10, 공격 전 0.5초 떨며 예고, 가시는 떨어질 때만 아픔, 해달이 바닥에 있을 때만 덮치기, 절반 아래 빨라지고 꽃게 소환), 물살 경고 45초(round.ts·hurry-banner.tsx), 소리(scripts/sounds/games/bubble-otter.js·sounds.ts·feedback.ts). 아이폰 확인함.
- 버블 해달 좌우 이동을 ◀▶ 버튼에서 좌우 조이스틱으로 바꿈(action/ui/joystick.tsx 공통: 손가락 댄 자리가 가운데, 10px 넘게 밀면 그 방향, 떼면 멈춤). 문구 bubbleOtter.left/right → bubbleOtter.move.
- 18-2e 완료: 6~20스테이지(levels.ts 판 15개 추가, stages.ts), 구간 배경·블록 색(themes.ts, draw-background.ts, draw-tiles.ts), 새 적 3종(enemy-swimmers.ts, draw-swimmers.ts: 복어·돌진 물고기·갈매기, 꽃게는 enemy-crab.ts로 분리), 보스 4종을 bosses/ 폴더로 나눔(hermit·octopus·manta·whale + draw-*), 보스 공격(spikes.ts: 가시·먹물·물방울). 아이폰 확인함.
- 버블 해달 개발용 스테이지 잠금 해제는 확인 뒤 다시 끔(stages.ts DEV_UNLOCK_ALL_STAGES). 다음: 18-3(레이싱 기획).
- 복어가 안 잡힘: 발판 사이 높이를 헤엄쳐 방울이 닿지 않았음. 복어·돌진 물고기는 발판에서 쏜 방울 높이(발 위 13)를 헤엄치게 하고(enemies.ts spawnY, tiles.ts nearestShotLane), 빠져나오거나 부하로 나와도 가까운 방울 높이로 옮겨 감. 출렁임 12→6.
- 아이템 추가(사용자 결정): 물대포(items.ts·water-cannon.ts·draw-items.ts, 연쇄 2마리 이상이면 떨어짐, 5발, 적 바로 잡기, 보스 2), 하트(하트 3개 미만일 때 잡으면 20%, 한 판 하나). 쏘기 버튼이 물대포 동안 💦, 점수 줄에 남은 발 수. 효과음 powerUp·jet·heal.
- 물대포 떨어지는 조건: 연쇄 2마리 → 잡을 때마다 15% (연쇄 2마리 이상은 그대로 꼭). 한 판 하나.
- 18-3 완료: 레이싱 기획을 SPEC에 정리(위로 달리는 도로, 조이스틱+부스터 버튼, AI 5대, 12코스 4구간, 1~3 무료, 순위로 별 5개). 18-4를 a~e로 나눔. 다음: 18-4a.
- 18-4a: 로드 레이서(src/games/road-racer) 바탕. 카탈로그 베이직·trialStages 3, 코스 표(course.ts buildRoad: 구간 길이·옆으로 굽기·폭을 10마다 미리 계산), 자동 가속·조이스틱 핸들·길 밖 느려짐(car.ts), 3·2·1 출발, 결승 기록. 1코스 약 36초(코스 길이는 18-4d에서 다듬기). 다음: 아이폰 확인 뒤 18-4b.
- 로드 레이서 조작을 조이스틱에서 비행기 슈팅처럼 도로 화면 끌기로 바꿈(사용자 결정, DRAG_RATIO 1.25, 옆으로만). 아래 줄에는 부스터 버튼만.
- 로드 레이서 화면: 세계 세로 길이를 도로 칸 크기로 정해(viewHeightFor, 520~900) 빈 곳을 꽉 채움, 차는 아래에서 130 위. 부스터 버튼은 도로 오른쪽 아래에 반투명으로 겹침(boost-button.tsx), 아래 조작 줄 없앰.
- 18-4b: 장애물(고깔·기름·트럭, obstacles.ts)과 부스터(발판·캔 최대 3·버튼 2초, boost.ts). 코스마다 traffic 설정과 씨앗으로 물체 자리를 정함(track-objects.ts, 늘 같은 자리). 1코스 시뮬: 피하며 부스터 29.1초, 피하기만 33.5초, 가운데만 36.4초(8번 부딪힘). 효과음은 18-4d, 지금은 진동만.
- 18-4c: AI 5대(rivals.ts: 세 줄 중 장애물·앞차 없고 캔·발판 있는 줄 고르기, 실수, 부스터, 경주 붙이기), 내 차·AI 같은 움직임(car.ts driveCar), 차끼리 부딪힘(contacts.ts), 순위·결승(ranking.ts), 순위로 별·결과 창·기록 저장(점수=기록 0.1초). 내 차는 맨 뒤 칸 출발. 1코스 장애물 간격 420→320. 시뮬 40판: 고수 1~2위, 보통 1~3위, 초보 2~4위, 가만히 있으면 6위.
- 18-4d: 해안 도로 1~3코스(stages.ts course(), 뒤로 갈수록 좁고 굽고 촘촘, AI 빠름), 전용 효과음 12개·배경음(scripts/sounds/games/road-racer.js), 추월하면 소리. 시뮬 40판: 1코스 약 44초, 2코스 약 54초, 3코스 약 57초. 개발용 코스 잠금 해제 켬(stages.ts DEV_UNLOCK_ALL_STAGES), 18-4e 확인 뒤 false로.
- 로드 레이서 배경음을 음악에서 경주 소리 반복(엔진 92Hz 떨림·도로 바람·지나가는 차 2대, 8초, 이음매 없게)으로 바꿈(사용자 요청).
- 로드 레이서 다음 코스는 3위 안(별 3개 이상)이어야 열림(passedStages, StagePicker minStarsToUnlock, 결과 창 안내). 내 차 표시: 노란 빛 테두리와 머리 위 노란 화살표, 토끼 차 분홍→은색.
- 18-4e: 4~12코스(사막 회전초, 눈길 빙판, 네온 도시 갈림길, 구간별 색·길가 장식). 시뮬 30판: 고수 3위 안 75~100%, 초보는 뒤 코스에서 0~50%. 갈림길 편한 길 최고 속도 0.86. 개발용 코스 잠금 해제 아직 켬.
- 로드 레이서 속도계(speedometer.tsx, 왼쪽 아래 반투명): km/h·막대, 부스터 주황 ▲, 느려지면 빨강 ▼과 까닭(부딪힘·길 밖·미끄러짐·돌길·막힘). clock 사건에 speed·speedState.
- 10~12코스 AI 속도를 낮추기 전 값으로 되돌림(사용자 결정). 시뮬 30판 3위 안: 고수 10코스 50%, 11코스 20%, 12코스 63%.
- 18-4e 완료, 개발용 코스 잠금 해제 끔. 혼자 하기 레이싱 끝. 다음: 19(EAS 개발용 빌드).
- 버블 해달 아이템(물대포·하트)을 크게(ITEM_SIZE 16→26) 그리고 방울 테두리 대신 둘레를 도는 반짝이 별로 간식과 구분.
- 버블 해달 조작: 조이스틱 → 판 끌기(DRAG_RATIO 1.25, 최고 260/초, MOVE_SPEED 없앰). 점프·쏘기 버튼은 판 안 오른쪽 아래 반투명(판 자리를 fitViewport로 계산). 아래 버튼 줄 없애고 좌우 여백 줄여 판을 키움.
- 버블 해달 끌기: 넘친 거리를 버려 조금 가다 멈추던 것 고침(otter.dragLeft로 모아 따라감), 최고 빠르기 260→420.
- 버블 해달 판 끌기·판 안 버튼을 해 보고 조이스틱(아래 줄)으로 되돌림(사용자 결정). 아이템 크게 한 것은 그대로.
- 버블 해달 걷기 속도 130 → 140 (사용자 요청, 145는 빨라서 140으로).
- 버블 해달 과일 비(fruit-rain.ts): 보스를 쓰러뜨리면 과일 18개(20점), 6초 안에 줍기, 별 기준에 절반 포함. 시뮬: 바닥만 뛰어다녀도 18개 중 12~13개.
- 액션 게임 첫 진입 빈 화면: GameCanvas가 판 크기를 안 뒤에만 Skia 캔버스를 만들게 함(소리 지연은 해 보고 걷어냄).
- 액션 게임 로딩 화면(screens/game/game-loading.tsx): 0.5초 뒤 게임을 띄우며 걷음(registry loading: true). 앞서 넣은 지연·확인용 기록은 걷어냄(캔버스는 크기를 안 뒤에만 만듦은 유지).
- 첫 진입 빈 판 진짜 원인(iOS): Skia 캔버스 번호가 JS를 불러올 때마다 1000부터 다시 매겨지는데 휴대폰 쪽 목록은 Reload해도 남아, 지난번 캔버스가 뒤늦게 정리되며 같은 번호 등록을 지움(SkiaUIView.mm dealloc). action/skia-view-ids.ts로 번호를 매번 다르게 시작. 다시 그리기 꼼수는 뺌. 로딩 화면은 게임이 뜨면 바로 걷음. 안드로이드 에뮬레이터는 재현 안 됨(iOS 전용 코드), 아이폰 확인 필요.
- 비행기 슈팅 공격 단계·아이템·필살기(사용자 요청): 1단계 시작, 파워업 먹으면 3단계까지(1줄 0.24초 / 2줄 0.15초 / 3줄 0.15초), 맞으면 한 단계 내려감. 하트 드롭(버블 해달 규칙). 필살기 게이지(한 번만 저장, 맞으면 +30)와 오른쪽 아래 💥 버튼. 새 파일 items·special·special-gauge·draw-items·draw-hud·special-button, 소리 4개.
- 막힌 점: 없음. 실기 미확인(드롭률·게이지 속도·1단계 보스전 난이도는 손맛 보고 조정 필요).
- 다음: 수치는 sky-shooter/physics.ts의 POWER_DROP_*·HEART_DROP_CHANCE·SPECIAL_* 에서 조정. 필살기 버튼은 input.shootPresses로 들어감.
- 하트 드롭 줄임(사용자 의견: 맞자마자 떨어져 무적 같음): 확률 12% → 4%, 맞은 뒤 25초 동안 안 떨어짐(heartCooldown), 한 판에 최대 하나.
- 난이도 올림(사용자 의견: 3단계라 쉬움): enemy-fire.ts FIRE_INTERVAL_SCALE 0.8·갈래 수 늘림, 적 체력(physics ENEMY_KINDS), 보스 체력 1.3배·적 총알 속도 +5%(stages.ts). 별 기준 점수는 체력에서 자동 계산.
- DEV_UNLOCK_ALL_STAGES 다시 켬(개발 중만, 출시 빌드는 __DEV__로 꺼짐). 확인 끝나면 false로 돌릴 것.
- 공격 단계 유지: 깬 뒤 다음 스테이지(또는 다시 하기)는 그 단계로 시작(createSkyShooterWorld의 power 인자), 실패 뒤는 1단계. 적 체력 한 번 더 올림(정찰기도 2), 필살기 적 피해 12 → 20(중간 보스 16도 한 번에).
- 보스 체력 다시 1.3배(처음 대비 약 1.7배, 1스테이지 80 → 105, 최종 415 → 540), 모함형 포대 30 → 40. 단계 나누기는 모두 비율이라 그대로 동작.
- 잡몹 무리 간격 ×0.8(stages.ts waveGap), 대포형·회전형·쌍포형 발 수 늘림(bosses/cannon·spinner·twin.ts), 1~7스테이지 보스 fireInterval 줄임(1: 1.4→1.2, 2: 1.9→1.6, 3: 1.2→1.05, 4: 1.15→1.05, 5: 1.6→1.45, 7: 1.4→1.3).
- 정찰기 체력 2 → 1로 되돌림(사용자 요청).
- 하트 이어 가기: 깬 뒤 다음 스테이지는 남은 하트 그대로(createSkyShooterWorld·createRoundState의 hearts 인자), 실패 뒤 다시 도전은 3개.
- 비행기 슈팅 그림 넣기: preview/sky-shooter/*.jpg(사용자가 만든 그림) → npm run sprites(scripts/images/cut-sprites.js, 배경 남색을 이웃 비교로 따내고 작은 점 무시하고 자름) → assets/images/games/sky-shooter/*.png. sprites.ts·use-sprites.ts(useImage)·action/sprites.ts(drawSprite: 회전, 맞으면 하얗게). 판정 크기는 그대로, 그림을 못 불러오면 예전 도형. 보스 그림 자리는 bosses/draw-shared.ts BOSS_SPRITE_BOX(dy).
- 막힌 점: 웹은 액션 게임 미지원이라 실기 확인 필요. 이미지 처리는 Expo가 이미 가진 jimp-compact를 씀(package.json에는 없음).
- 4~7스테이지 보스 그림 따로(중포 순양함·톱날 원반·쌍동 전투선·불꽃 고리): stages.ts boss.sprite → 'boss-stage4'~'boss-stage7'. 공격은 그대로. cut-sprites.js MAX_DRIFT 70 → 34(남색 몸체가 배경으로 지워지던 것 고침).
- 적 총알 등급(Bullet.tier): 중간 보스 주황(그림 7, 판정 5.5), 보스 붉은 보라+빛(그림 9, 판정 6.5), 잡몹 그대로(5). 보스 총알 표시는 step.ts updateBossAndMark, 중간 보스는 enemy-fire.ts.
- 다시 도전하면 필살기 가득으로 시작(createSkyShooterWorld special 인자, 실패 뒤·비행 중 다시·게임 오버 뒤). 스테이지를 깨고 넘어갈 때는 0부터.
- 필살기 가득은 격추 뒤 다시 도전만으로 좁힘(사용자 요청). 비행 중 처음부터·게임 오버 뒤는 0부터.
- 필살기 게이지도 깨고 이어 가면 그대로(공격 단계·하트와 같이). 가득이면 💥 버튼도 켜진 채로 시작.
- 액션 게임 로딩 화면: 게임별 정보 src/games/<게임>/loading.ts(GameLoadingInfo: 배경색·강조색·그림·팁 키), registry loading. 화면은 screens/game/game-loading·loading-progress·loading-tips. 1.6초 뒤 눌러서 시작, 누를 때 게임을 띄움. 그림은 비행기 슈팅만(내 비행기), 나머지는 아이콘.
- 웹 오류 해결: 버블 해달 순환 import(boss-combat → bubbles → water-cannon → boss-combat)를 물대포 발사(fireJet·Jet)를 jet-fire.ts로 빼서 끊음. 웹에서 홈·로딩 화면 확인됨.
- 비행기 슈팅 화면 이름을 스카이 스트라이커(Sky Striker)로 바꿈(12개 언어 games.skyShooter.title). 코드 id·폴더는 sky-shooter 그대로.
- 홈 화면 개편: screens/launcher(launcher-layout 배치·날마다 추천, featured-card, game-tile, game-art, card-badge, launcher-header, launcher-colors). GameInfo에 genre·color·thumbnail 추가, 옛 components/game-card 삭제. 썸네일 7장 연결(catalog thumbnail, npm run thumbnails).
- 로딩 화면을 게임 모음 앱처럼 바꿈: 그라데이션 배경(components/vertical-gradient, 띠 32장), 가운데 작은 썸네일(game.thumbnail), "거의 다 왔어요"(game.loadingAlmost). GameLoadingInfo는 backgroundTop·backgroundBottom·accentColor·tips. 웹에서 확인됨.
- 썸네일 7장을 2D 플랫 카툰으로 교체(같은 파일 이름이라 코드 변경 없음, npm run thumbnails).
- 게임 화면 전체화면: 게임 경로 headerShown false, 게임 중 StatusBar hidden. 공통 games/ui/game-top-bar(나가기·소리·일시정지), action/ui/action-screen·action-hud, 퍼즐은 game-layout에 위 막대. 옛 heart-hud·pause-button·score-bar·score-line·race-hud 삭제. 웹에서 Skia 그림 불러오기로 멈춰 sky-shooter/use-sprites.web.ts(그림 없음) 추가. 액션 게임 판 모습은 아이폰 확인 필요.
- 버블 해달 그림 32장 연결: cut-sprites.js를 게임별 설정으로(초록 배경 따내기·안쪽 초록·초록 번짐 제거, bg-*·tile-*는 크기만 줄여 JPG, 버블 해달 최대 160/보스 320). 공통 action/use-skia-images(.web), sprites.ts flipX. bubble-otter/sprites.ts·draw-sprites.ts, 각 draw-*.ts는 그림 없으면 도형. 아이폰에서 크기 확인 필요(미리보기 합성으로만 확인).
- 웹 스카이 스트라이커 'MakeImageFromEncoded' 오류: 그림 불러오기를 공통 action/use-skia-images 하나로 합침(sky-shooter/use-sprites.web.ts 삭제, Skia는 불러올 때만 건드리고 실패하면 null). 새 웹 번들에 웹용 훅만 들어간 것 확인. 개발 서버는 npx expo start -c로 다시 띄워야 반영됨.
- 게임 열 때 잠깐 도형으로 보였다 그림으로 바뀌던 것: 로딩 화면에서 그림 미리 불러오기(GameLoadingInfo.preload, preloadSkiaImages 묶음 기억), 그림 다 불러와야 "눌러서 시작". 혹시 아직이면 게임판을 비워 둠(ready).
- 몬스터 움직임: action/sprite-bands.ts(띠로 잘라 sway·flap·swim) → 해파리·복어·돌진 물고기·갈매기·문어·가오리·고래. 해달 5장·꽃게 2장·소라게 2장 동작 그림은 사용자가 만드는 중(문구 전달함).
- 해달 동작 5장·꽃게·소라게 걷기 연결(draw-sprites drawOtterSprite·crabFrame·drawHermitSprite). cut-sprites에 작은 점·생성기 구석 별 표시 지우기 추가(이게 남아 그림마다 크기가 달랐음, 비행기 그림은 그대로).
- 해달: 걷기 그림(생성기가 반대 발을 못 그림) 빼고 방울 든 처음 그림 + 뒤뚱 걷기(OTTER_WADDLE_*), 쏘기·점프 그림 유지. otter-idle·walk1·2 파일은 안 씀(assets·preview에 남아 있음).
- 해달 점프 그림 뺌(사용자 요청): 공중에서도 방울 든 처음 그림.
- 2026-12-19 마무리: 액션 게임 4개 DEV_UNLOCK_ALL_STAGES 모두 true(출시 전 false로). 다음: 러너·로드 레이서 이어서. 6b0d4f8 뒤로 커밋 안 함.
- 18-5 러너 개편 2 기획 완료(SPEC·TASKS). 원작 나무위키는 자동 접속 막혀 사용자가 붙여 준 글로 참고. 다음: 18-5a 바탕부터(지금 러너는 자동 달리기 구조라 거의 새로 짬).

## 2026-12-19 · 러너 미리보기 그림
- 한 일: 뛰기 시트 오른쪽 칸을 왼쪽 칸과 같은 그림으로 두고, 앞으로 나간 다리(바지·신발 파란 부분)만 어둡게 칠해 먼 쪽 다리로 구분함 (assets/darken-front-leg.ps1).
- 막힌 점: 생성기는 앞발을 바꿔 그리지 못하고, 다시 그리면 얼굴·체형이 달라짐.
- 다음: 사용자가 색 구분으로 충분한지 확인. 그림은 아직 게임에 연결하지 않음.
- 러너 그림 12장 처리(cut-sprites에 runner와 -sheet 자르기 추가: 칸마다 테두리 선 안쪽으로 잘라 배경 다시 따냄·발 맞춤). 지금 러너에 주인공 그림 연결(draw-runner-sprite, 로딩 미리 불러오기). 뛰기 두 칸이 거의 같은 그림(차이 2.9%)이라 다시 받아야 함.
- 러너 숙이기 뺌(사용자 요청): 조작은 누르면 바로 점프(기다림 없앰), 낮은 새·가로대는 코스에서 뺌, 12개 언어 문구 수정. player.ts의 slide 코드는 18-5a에서 정리. 뛸 때 통통·기울기 코드 움직임 추가.
- 18-5a 러너 바탕: ◀ ▶ 걷기(턱에 막힘, 화면은 앞으로만), 점프 한 번, 한 대 맞으면 쓰러짐 → 목숨 3·중간 깃발 2개에서 다시, 에너지 막대(32초, 간식으로 채움). 2단 점프가 필요한 장애물·높은 턱·물고기·높은 딸기는 코스에서 뺌(18-5f에서 12스테이지로 새로 짬). doubleJump·slide 소리는 안 씀.
- 러너 간식 줄임(사용자 의견, 참고 화면 5장): 붙은 묶음마다 하나만, 최소 1.3초 간격(thinTreats, TREAT_SPACING_SECONDS). 점수 사탕50·체리100·딸기150, 쓰러짐 -100, 간식 에너지 5·7·9초.
- 러너 물풍선 던지기 기본으로 넣음(balloons.ts, 💧 버튼, 던지기 그림 0.2초): 새·통·바위를 부숨 +100. 18-5b는 이제 선물 상자·전기자전거·번개 운동화만 남음.
- 18-5b 일부: 선물 상자 3개(gift-boxes.ts)와 전기자전거(bike.ts, 앞으로만·맞으면 자전거만 날아감). 번개 운동화가 남음. 실기 확인 전.
- 2026-12-20 18-5b 끝: 번개 운동화(shoes.ts) 8초 무적, 앞으로만, 닿는 장애물 부숨. 상자 아이템 순서 GIFT_BOX_ITEMS(자전거·운동화·자전거). 실기 확인 전, 커밋 안 함. 다음 18-5c 적.
- 2026-12-20 부딪힘 규칙 변경: 장애물은 에너지 -8초+휘청(OBSTACLE_ENERGY_COST, STUMBLE_*), 몹(MOB_KINDS=새, 18-5c 적 추가 예정)은 쓰러짐.
- 2026-12-20 18-5c 적 6종: enemy-specs.ts(값)·enemy-plan.ts(배치)·enemies.ts(움직임·판정)·draw-enemies.ts(도형). 1스테이지 4마리 → 16스테이지 13마리. 실기 확인 전, 커밋 안 함.
- 2026-12-20 물풍선은 몹(적·새)만 잡음, 통·바위는 안 부서짐(사용자 결정). 실기 멈춤 원인: draw-enemies.ts worklet 순서(drawOne을 위로).
- 2026-12-20 물풍선: 땅에서는 낮고 곧게, 점프 중은 예전 포물선. 잡몹 모두 체력 1(딱정벌레 2→1, +100).
- 2026-12-20 물풍선 거리: 땅 380/60/600, 점프 중 340/180/900, 달리며 던지면 사람 빠르기(world.playerVx)를 더함.
- 2026-12-20 번개 운동화 중에는 물풍선 못 던짐(사용자 결정).
- 2026-12-20 에너지 닳는 빠르기 1.6배(ENERGY_DRAIN): 가득 → 바닥 32초 → 20초.
- 2026-12-20 던지는 것 물풍선 → 도토리(🌰, 코드 도형, 코드 이름은 balloon 유지), 12개 언어 문구 변경. 자전거 탈 때 던지는 높이 27→40. 도토리 그림은 preview/runner/item-acorn.jpg에 넣음. 게임에 아직 연결하지 않음.
- 2026-12-20 도토리 그림(item-acorn) 연결.
- 2026-12-20 18-5d: falling-rocks.ts(+plan, draw), terrain.ts Cloud에 slide·sink(하마), 장애물 부딪힘은 obstacles.ts bumpObstacle로 공통. 도형으로만 그림, 실기 확인 전.
- 2026-12-20 번개 운동화도 ◀ ▶ 조종(안 누르면 멈춤, SHOES_SPEED 1.3), 보통 걷기 WALK_RATIO 0.85로 느리게. 자전거만 자동 전진.
- 2026-12-20 18-5e 보스: boss-specs.ts·boss.ts·boss-shots.ts·draw-boss.ts·finish.ts. 봇 시뮬레이션 20판씩 모두 깸(너구리가 가장 어려움). 도형으로만 그림, 실기 확인 전.
- 2026-12-20 18-5f: stages.ts 12줄(예전 16줄에서 고름, 쉬는 시간 +0.06), 효과음 7개(throw·defeat·stumble·item·boss 3개, doubleJump·slide 지움), 보스 균형 조정. 코스 전체 손맛은 실기 확인 필요. 무료 맛보기는 아직 5.
- 2026-12-20 곰 임금 체력 18 → 16으로 되돌림(사용자 요청).
- 한 일: preview/runner에 걷기·번개뛰기 시트, 자전거 던지기, 적 6, 보스 3, 투사체 5, 바위·하마, 숲 배경 3을 넣음. 걷기·뛰기 1칸은 밝은 앞다리, 3칸은 어두운 앞다리.
- 막힌 점: 걷기 4칸 발 간격이 칸마다 조금 다름. 배경 좌우 이음은 생성기 한계.
- 다음: 사용자가 걷기·뛰기 시트를 잘라 연결. 그림은 아직 게임에 연결하지 않음.
- 2026-12-20 18-5g: 러너 그림 21장 연결(sprites.ts). 걷기(보통)·뛰기(운동화) 4장 순환, 적·보스 움직임은 코드로(뒤뚱·날갯짓·젖히기), 하마는 물 아래를 잘라 그림. 그림 없으면 도형. 실기 확인 필요.
- 2026-12-20 러너 배경음 교체: composeLoop 대신 runner.js의 runnerSong(다장조 150bpm 16마디, 통통 베이스·뒷박 화음·멜로디·드럼).
- 2026-12-20 물고기 다시 넣음(적 'fish'): 3스테이지부터 물 위 구름 사이 틈에 놓임(enemy-plan placeFish), 물속 1.5초(마지막 0.5초 거품 경고) → 물 위 약 110까지 튀어 오름. 물속이면 안 맞고 안 닿음. 그림 없음(도형). 꼭대기 vy===0 재도약 버그는 높이 판정으로 피함.
- 2026-12-20 에너지 닳는 빠르기 1.6 → 2.0(가득→바닥 16초). 간식 다 먹고 걸어서 갈 때 여유 4~16초(12스테이지 가장 빠듯), 장애물 한 번(-8초)이면 촉박.
- 2026-12-20 보스가 던진 것에 맞으면 bumpObstacle(에너지 -8·휘청)로 바꿈, 자전거면 자전거만 날아감. 보스 몸은 그대로 쓰러짐.
- 2026-12-20 보스 등장 때 에너지 가득 → +50%(BOSS_ENERGY_REFILL, 최대 가득). 보스 방에서 쓰러졌다 다시 하면 다시 등장하며 또 +50%.
- 2026-12-20 보스 예고: 방 앞 480부터 배경 어둡게(drawBossDim)+bossNear 경고, 보스 상태 intro(2.2초 말풍선 boss-banner.tsx, 12개 언어). entering·intro 동안 조작·걷기 멈춤, 보스 무해. 대사는 원작과 다른 우리 문구.
- 한 일: preview/runner에 간식 3(사탕·체리·딸기), 장애물 6(상자·바위·새·스프링·통·가시), 물고기 enemy-fish를 넣음.
- 한 일: preview/runner에 땅타일·물타일, 풀 가장자리, 구름·무너지는 구름·흙섬 발판을 넣음. 풀·발판 배경은 마젠타.
- 막힌 점: 생성기는 6:1·3:1·2:1을 못 그려서 자름. JPEG 마젠타는 완전 #FF00FF가 아님.
- 다음: 사용자가 연결. 그림은 아직 게임에 연결하지 않음.
- 2026-12-20 러너 그림 16장 더: 간식 3·장애물 6·물고기·땅(tile-dirt 무늬+edge-grass 띠, 비탈은 skew)·물(tile-water, 흐름)·구름/무너지는 구름/흙섬(가운데만 늘리는 draw-textures.ts drawSlicedSprite). 노을·밤은 themeTint. 분홍 배경 따내기(cut-sprites isMagenta). 실기에서 땅 무늬 이음새·성능 확인 필요.
- 2026-12-20 번개 운동화가 끝나면 2초 무적(SHOES_AFTER_INVINCIBLE, 깜빡임). 새 그림은 왼쪽을 봐서 뒤집지 않음.
- 2026-12-20 러너 전 스테이지 자동 검사(체크포인트마다 시작, scratchpad rsim/fuzz3.js)로 버그 3개 고침: 다시 시작하면 지나온 박쥐가 한꺼번에 날아옴(damage.ts respawn), 박쥐 예고 없음(BAT_WARN_SECONDS 1초 ! 표지·찍찍 소리), 다시 시작 지점이 물 바로 옆(world.ts CHECKPOINT_RUNWAY 170/BACK 70). 새도 땅 높이를 따라 날게(obstacles.ts).
- 2026-12-20 러너 이름 "도토리 대모험"(영어 Acorn Adventure, 일본어 どんぐり大冒険; 폴더·코드 이름은 runner 그대로). 4스테이지부터 과일 4개 더(EXTRA_FRUIT_*, coins.ts addExtraFruit).
- 2026-12-20 점수 띄우기: 간식(사탕·과일)을 먹을 때만 그 자리에 +점수가 떠올랐다 사라짐(score-popups.ts, draw-score-popups.ts 블록 숫자, 글꼴 안 씀).
- 2026-12-20 보스 방에 들어가면 전기자전거·번개 운동화가 풀림(boss.ts, 반짝이 + shoesEnd 소리).
- 2026-12-20 번개 운동화로 장애물·몹·떨어지는 돌을 부수면 점수 띄우기(+100, 몹은 그 몹 점수). 에너지는 안 참.
- 2026-12-20 하마 버그 고침: 다 잠긴 순간 조금 떠올라 다시 받아 주기를 되풀이해 멈췄음 → 다 잠기면(submerged) 끝까지 떠오를 때까지 못 밟음. 검사 rsim/hippo.js(48번 중 39번 멈춤 → 0번).
- 2026-12-21 물이 있는 곳은 풀 띠를 빼고 그림(draw-ground.ts drawGrassSpan). 물 있는 3~12스테이지 모두 같은 방식.
- 2026-12-21 장르를 게임마다 나눔(types.ts GameGenre·GENRE_LABEL_KEYS, 12개 언어 genre.* 문구). 'action' 장르와 genre.action 문구는 없앰.
- 2026-12-21 도토리 대모험 가로 화면: expo-screen-orientation 설치(app.json orientation default + 앱 시작 때 세로 고정, use-screen-orientation.ts), ActionScreen landscape, 세계 780×360·GROUND_Y 280·PLAYER_X 120·CAMERA_PUSH_X 300, 보스 방 = 화면 폭, 다시 시작 지점 뒤쪽 땅 틈도 피함. 검사(fuzz3·하마·보스·에너지) 이전과 같음. 아이폰 화면 확인 전.
- 2026-12-21 두더지 대장도 앞뒤로 움직임(patrol 110, speed 50). 보스가 쓰러지는 동안 화면 고정 유지, 깬 뒤 걷기에서 화면이 부드럽게 따라감(step.ts followForward) — 쓰러질 때 보스가 가운데로 순간이동해 보이던 문제.
- 2026-12-21 가로 화면 난이도: 장애물 약 97→150개(stages.ts SKY_CHANCE_SCALE 0.3·GAP_SCALE 0.85, course.ts SKY_EVERY_SECONDS 14 — 쉬는 시간만 줄이면 거의 안 늘었음), 보스 공격 간격 ×0.85·던진 것 더 빠르게(boss-specs). 다시 시작 지점 뒤 장애물(구덩이)도 피함.
- 2026-12-21 화면을 더 가깝게: 세계 780×360 → 586×270(GROUND_Y 215, PLAYER_X 90, PUSH 225, HUD_TOP 37), 높은 구름 위에서는 화면이 올라감(CAMERA_PLAYER_TOP 90). 규칙 값(점프·속도·간격)은 그대로. 검사 문제 0.
- 2026-12-21 스프링 점프 낮춤: SPRING_SPEED 1180 → 950 (높이 약 268 → 174). 코스 배치는 SPRING_FLIGHT_SECONDS로 자동 맞춤, 검사 문제 0.
- 2026-12-21 보스 앞뒤 폭 넓힘: 두더지 170(빠르기 60), 너구리 220(85), 곰 250(75). 보스 방 586 안에서 왼쪽 끝은 x 약 190~250.
- 2026-12-21 스프링 발판에 의미: 튀어 오른 길 아래 넓은 장애물(course.ts springPayloadKind), 꼭대기 딸기(coins.ts springApexFruit, 땅 위 189 — 보통 점프로 못 닿음). 스프링은 4·5·10스테이지(4·5는 넓은 상자, 10은 가시). 밟고 지나가면 장애물 안 닿고 딸기 먹음 확인.
- 2026-12-21 스프링 물길 구간(feature-springs.ts, Cloud.spring·bounceTime, world.padFlight): 5~12스테이지 1번씩, 걷기·자전거·운동화 모두 9판 중 9판 건넘(자전거 11스테이지 8/9). 꼭대기 체리 때문에 에너지 여유 늘어남(5~12: 25~42초). 실기 확인 전.
- 2026-12-21 구름·스프링 하늘길(feature-cloud-springs.ts) 추가, 구름·스프링 발판 작게(sky-section 걷는 빠르기 기준). 공중에서 맞추는 봇(rsim/steer.js)으로 걷기 전부 건넘, 자전거·운동화는 늦게 뛴 경우 빼고 건넘. 체리 포물선으로 에너지 여유 41~65초(최대 32초라 실제로는 가득 채우는 정도).
- 2026-12-21 도토리 대모험 버튼에 그림: 점프 = runner-jump (던지기는 🌰 그대로) (HoldButton에 icon·iconScale 선택 props 추가, 다른 게임은 그대로 글자).
- 2026-12-21 버블 해달 점프 버튼도 otter-jump 그림 (게임 속에서는 여전히 안 씀).
- 한 일: preview/road-racer에 운전사 얼굴 6, 아이템 2, 장애물 4를 넣음. 개구리는 초록이라 배경만 분홍.
- 막힌 점: JPEG 초록·분홍은 완전 순정색이 아님.
- 다음: 사용자가 연결. 그림은 아직 게임에 연결하지 않음.
- 2026-12-21 로드 레이서 그림 12장 연결(sprites.ts, cut-sprites에 road-racer 추가, 긴 변 128): 운전사 얼굴 6, 캔·발판, 고깔·기름·트럭·회전초. 차 몸통은 코드 그대로. 로딩 화면에서 미리 불러옴. 실기 확인 전.
- 2026-12-21 로드 레이서 운전사 고르기(driver-choice.ts 저장, driver-picker.tsx, createRaceWorld에 driver). 겉모습만. 12개 언어 문구. 실기 확인 전.
- 2026-12-21 결제 방식 변경(사용자 결정): 무료·구독 두 등급, 월 2,900원, 프리미엄 없음. 무료 = 게임 7개 + 액션 앞 스테이지 + 광고(결과 창 다음 스테이지 3번에 한 번, ad-schedule.ts). 광고는 src/api/ads.ts 빈 자리, 개발 빌드에서는 AdPlaceholder 1.5초. 실제 AdMob은 TASKS 34b(개발 빌드 필요).
- 2026-12-21 게임 10개 채우기 기획(SPEC, TASKS 19-1~19-3c): 숫자 밀기(무료 퍼즐), 테니스(직접 이동+치기, 앞 3 무료), 정글 모험(밟기·구르기·대포·덩굴·동물 친구·두 주인공, 앞 5 무료). 다음: 19-1부터.
- 2026-12-21 19-1 숫자 밀기 완료(src/games/number-slide, 무료 퍼즐, 12스테이지, 12개 언어). 12스테이지 모두 풀 수 있음 확인. 남음: 썸네일 그림(지금 🔢), 아이폰 확인. 다음: 19-2a 테니스.
- 한 일: 숫자 밀기 썸네일을 preview/thumbnails/number-slide.jpg에 넣고 npm run thumbnails로 960x540 앱 파일을 만듦.
- 막힌 점: 없음.
- 다음: 홈에서 썸네일이 보이는지 확인. 아이폰 확인은 아직.
- 2026-12-21 숫자 밀기 썸네일 연결(assets/images/thumbnails/number-slide.jpg).
- 2026-12-21 숫자 밀기 난이도: 거리 합 목표로 섞어 12스테이지가 빠짐없이 어려워짐(3×3은 최소 6·10·14·20수, variant로 고정). 별 기준도 어려움 기준으로 바꿈.
- 2026-12-21 숫자 밀기 5×5 거리 합 32·38·44·50 → 32·44·70·86 (11·12는 완전히 섞은 판 수준, 사용자 요청 "상위 10%만").
- 2026-12-21 숫자 밀기 안내 줄 왼쪽에 목표 모양 미리 보기(goal-preview.tsx, 판 크기대로 1부터, 오른쪽 아래 빈칸).
- 2026-12-21 19-2a 테니스 경기 바탕(src/games/tennis, 공통 StickJoystick·TouchInput.stickX/Y 추가). 연습 경기(보통 상대, 2게임 먼저). 봇 대전으로 상대 실력표 잡음(약 120/0.65/0.32 ~ 최강 235/0.93/0.14, match-config.ts).
- 막힌 점: 미리 누른 치기가 공 닿는 끝에서 바로 쳐서 늘 빗나감 → 알맞은 자리 올 때까지 기다리게(readyToSwing). 다음: 19-2b 대회 화면.
- 2026-12-21 테니스 매치 포인트 알림(MatchConfig.callMatchPoint, score.ts matchPointFor, 서브 전 띠·소리). 19-2b에서 8강부터 켠다. 연습 경기는 켜 둠.
- 2026-12-22 19-2b 테니스 대회 화면(조 추첨·예선·토너먼트·결과, 저장, 광고는 내 경기 3번에 한 번). 내 이름 = 계정 이름(api/account.ts, 지금은 늘 null) 또는 손님. 대회 2,000번 모의 진행 문제 0.
- 다음: 19-2c (배경음·그림·썸네일).
- 한 일: preview/tennis에 선수 8·타일 2·대회 3장을 넣고, preview/thumbnails/tennis.jpg를 만든 뒤 npm run thumbnails 함. 선수 배경은 자홍.
- 막힌 점: JPEG 자홍은 완전 #FF00FF가 아님.
- 다음: 사용자가 연결. 그림은 아직 게임에 연결하지 않음.
- 2026-12-22 테니스 한 대회(백팩 오픈)·모든 경기 3세트(세트=2게임)·라운드별 상대 실력·8강까지 무료(trialStages 4). 대회 저장 형식 version 2(예전 저장은 버림). 온라인은 SPEC·TASKS 19-2d에 기획만.
- 2026-12-22 테니스 서브 두 번 누르기(올리기·치기, 동그라미 타이밍), 맞은 곳별 결과(정확·길게·낮게·네트), 폴트·세컨드·더블 폴트, 빈 휘두르기. 봇 대전: 서툰 타이밍이면 내 서브 폴트 약 15%.
- 2026-12-22 19-2c 테니스 그림·배경음: 선수 8장(준비·뛰기·치기·서브, 뛸 때 좌우 뒤집어 다리 번갈아), 코트 바닥 타일(선·네트는 판정 맞추려고 코드), 치기 버튼·대회 큰 그림·트로피·썸네일, bgm(사장조 128bpm). 선수 그림 크기 SPRITE_HEIGHT 52는 실기 보고 조정.
- 한 일: player-me-serve-ready.jpg를 옆모습으로 다시 그림. player-me-serve-toss.jpg는 라켓 팔 위로, 공 손 손바닥이 하늘, 고개는 위를 보게 고침.
- 막힌 점: 없음.
- 다음: 사용자가 다시 따내 연결.
- 2026-12-22 테니스 내 서브 3단계 그림(serve-ready 공 든 그림이면 코드 공 안 그림 → toss → hit), 서브 공은 몸 옆(TOSS_SIDE 15)·더 높이(TOSS_DRAW_SCALE 1.28). 대회 큰 그림은 틀(View)에 넣어 아이폰 넘침 고침.
- 2026-12-22 서브 그림 다시(참고 자세): 공 내밀고 준비 → 라켓 머리 위로(TALL_SCALE 1.6, 발 맞춤) → 마무리는 serve-hit 대신 swing 그림 좌우 뒤집기. 공은 손(-16, 위 16.5)에서 라켓 끝(+3, 위 60.5)으로.
- 2026-12-22 서브 그림 옆모습으로 교체(준비: 오른쪽으로 공 내밂, 올리기: 왼손 들고 라켓 뒤로). 공은 손(+15, 위 20)에서 들어 올린 손 위(+10, 위 52)로. serve-hit 그림은 안 씀(휘두르기 뒤집기).
- 한 일: 서브 공격 4장(back·hit·follow·finish)을 preview/tennis에 넣음. 준비·올리기는 그대로. 공격 그림에는 공 없음.
- 막힌 점: 없음.
- 다음: 사용자가 따내 연결.
- 2026-12-22 내 휘두르기 손맛: 젖히기(WINDUP)→몸 기울기·앞으로 내딛기·맞는 순간 살짝 커짐 + 라켓 자국(draw-swing.ts). 값은 draw-players.ts 위 상수.
- 한 일: 포핸드 3장 preview/tennis/player-me-swing1·2·3.jpg (젖히기·맞히기·마무리). 기준은 player-me-ready, 뒷모습만. 예전 swing.jpg는 그대로. 게임 코드는 안 건드림.
- 막힌 점: 없음.
- 다음: 사용자가 확인하고 따냄.
- 2026-12-23 내 휘두르기 3장(swing1 젖히기→swing2 맞히는 순간→swing3 마무리, SWING_TIME 0.24). 라켓 자국·기울이기 효과는 뺌(draw-swing.ts 삭제). 공 맞히면 바로 swing2로. 서브 친 뒤는 swing3.
- 한 일: 상대 서브 준비·올리기 preview/tennis/player-ai-serve-ready.jpg·player-ai-serve-toss.jpg. 기준 player-ai-ready, 카메라 정면 왼손잡이(라켓은 화면 오른쪽). 예전 serve.jpg는 그대로. 게임 코드는 안 건드림.
- 막힌 점: 없음.
- 다음: 사용자가 확인하고 따냄.
- 2026-12-23 상대 서브 그림 2장(왼손잡이: 공 화면 왼쪽): serve-ready(공 든 그림이면 코드 공 숨김) → serve-toss. 공은 가슴 앞(-5, 위 18)에서 뻗은 손 위(-10, 위 54)로. 휘두르기 0.24초.
- 한 일: 심판 preview/tennis/umpire.jpg. 높은 흰 의자 다리까지, 오른쪽(코트)을 봄, 자홍 배경. 기준 그림체는 player-me-ready. 게임 코드는 안 건드림.
- 막힌 점: 없음.
- 다음: 사용자가 확인하고 따냄.
- 2026-12-23 테니스 양옆 여백: GameCanvas bleed(세계 밖도 그림) + 바깥 바닥 넓게. 심판(UMPIRE x12, 네트 옆) 그림과 말풍선(umpire-bubble.tsx: 아웃·네트·폴트·더블 폴트, 그 밖엔 점수).
- 2026-12-23 심판 "인!": 선에서 IN_CALL_DISTANCE(12) 안쪽에 들어간 공(bounce closeIn). 시뮬 30경기 797점에 344번(점 2~3개에 한 번).
- 2026-12-23 네트 실수: 내 타이밍 어긋남 |off|>0.5부터 최대 60% 확률로 네트(launchIntoNet), 상대 실수의 35%는 네트. 시뮬 30경기: 상대 네트 204점/790점, 멈춤 없음(긴 랠리는 90초 넘어 멈춤으로 잘못 세던 것).
- 2026-12-23 네트 높이 18→28(판정·그림 같이), 그물망(반투명 바탕+가로세로 줄, 가운데 끈). 시뮬 30경기 멈춤 없음.
- 한 일: 심판 umpire.jpg를 투시 없는 옆모습으로 덮어씀. 오른쪽(코트)을 봄, 의자 사다리 가로대, 자홍 배경. 게임 코드는 안 건드림.
- 막힌 점: 없음.
- 다음: 사용자가 연결.
- 2026-12-23 도토리 대모험 번개 운동화: 자전거 타다 신으면 자전거 내림, 신은 채 자전거 = +500점(BIKE_TO_POINTS), 몸 1.75배(SHOES_SCALE, 그림·getPlayerBox 같이, 0.25초 동안 커지고 작아짐).
- 2026-12-23 선물 상자를 몸·자전거로 깨면 뒤로 밀림(pushBack, 약 16만큼: 0.24초·133, 아이템 튀는 빠르기 420→340). 시뮬: 자전거로 깬 뒤 아이템 먹음 2/33 → 27/33, ▶ 누른 채 23/35(못 먹은 건 시험 배치로 구덩이에 빠진 경우).
- 2026-12-23 구름다리 살짝 줄임(하늘 구름 머무는 시간 0.07~0.19·늦게 0.06·여유 10, 하늘길 구름 56~80), 하마 줄임(머무는 시간 0.3~0.44, 물 위 높이 17). 봇 건너기 모두 9/9, 하마 멈춤 0, 문제 0.
- 2026-12-23 테니스 이름 "꼬마 테니스왕"(Tiny Tennis Champ), 12개 언어 games.tennis.title.
- 한 일: 로딩 그림 9장을 preview/loading/에 넣음(tennis·runner·sky-shooter·bubble-otter·road-racer·tic-tac-toe·memory-match·lights-off·number-slide). 16:9, 홈 카드와 다른 장면. 게임 코드·thumbnails 스크립트는 안 건드림.
- 막힌 점: 없음.
- 다음: 사용자가 npm run thumbnails 하고 로딩 화면에 연결.
- 2026-12-23 로딩 화면 그림을 홈 카드와 다르게: preview/loading → assets/images/loading (npm run thumbnails가 같이 처리), catalog loadingImage(없으면 thumbnail).
- 2026-12-23 테니스 첫 화면 그림 틀 16:9 → 5:4 (세로로 늘림). 남는 자리 채우기(flexGrow)는 아이폰에서 그림 원래 크기로 커져 화면을 넘쳐 되돌림.
- 2026-12-25 19-3a 정글 모험 바탕: src/games/jungle (곰 걷기·점프 높이 조절·밟기·구르기·코코넛 집기/던지기, 적 4종, 하트·깃발, 손으로 짠 코스 3개 + 🔜 9칸). 입력에 jumpHeld 추가. 소리는 러너 것 임시, 배경음·그림 없음(19-3d).
- 시뮬레이션: 적별 잡기 표 일치, 봇 코스 1~3 모두 클리어·멈춤 0, 무작위 입력 21만 프레임 이상 문제 0. 참고 게임 규칙 표는 메모리 jungle-adventure-reference·SPEC 3번.
- 다음: 아이폰에서 손맛(점프 높이·구르기 거리·코코넛 던지는 높이) 확인 → 19-3b 날다람쥐·탈것·대포·덩굴.
- 2026-12-25 든 코코넛에 적이 닿으면 잡고 코코넛 깨짐 (carry.ts hitWithHeldCoconut, 몸 판정보다 먼저). 발밑 적은 그대로 몸에 닿아 다침.
- 2026-12-25 19-3b 정글 모험: 곰+날다람쥐(짝 따라오기·바꾸기 버튼·맞으면 교대·🐾 짝 상자·활강·투구 튕김·몸 앞 코코넛), 멧돼지·캥거루 타기, 대나무 대포(자동·도는), 덩굴. 코스 1~3에 나눠 넣음, 입력에 swapPresses. 소리는 러너 것 임시(대포 = bossHit).
- 시뮬레이션: 새 규칙표 20개 모두 맞음, 봇 코스 1~3 각 30/30 클리어·멈춤 0, 무작위 입력 21만 프레임 문제 0. 덩굴은 구르다 뛰면 아무 때나 뛰어도 44번 중 41번 잡힘.
- 곰 혼자 시작·다시 시작도 혼자, 짝은 🐾 짝 상자에서만(사용자 결정). 코스 시작과 깃발 뒤마다 짝 상자.
- 하트 3칸 → 🎈 목숨(1개로 시작, 혼자 맞음·구덩이 -1, 0이면 게임 오버). 과일 30개마다·풍선(빨강1/초록2/파랑3)으로 +1, 코스마다 빨강 풍선·큰 송이 1개. 덩굴은 몸 상자에 닿으면 잡힘(여유 24).
- 다음: 아이폰에서 손맛(덩굴 놓는 힘, 도는 대포 빠르기 100°/초, 날다람쥐 활강) 확인 → 19-3c(12스테이지·나머지 적·보스).
- 2026-12-25 정글 모험만 가로 → 세로 화면 (보이는 폭 586 → 340, 하늘·흙을 화면 끝까지, 조작부는 게임판 아래 고정, 카메라 앞 여유 0.3). 다른 게임은 그대로.
- 2026-12-25 🐾 짝 상자는 들어 던져야 깨짐 (코코넛 목록에 kind 'partner'로 넣어 집기·던지기 재사용, 떨어지면 바로 깨짐). 짝 합류는 partner-join.ts로 분리.
- 2026-12-26 19-3c1: 4월드×5스테이지(20칸, id jungle-1~20 그대로) + 월드 지도(world-map·map-*·use-map-walk, 스테이지 탭 대신), 정글 4(앵무새·씨앗)·5(보스 큰 두더지 대장), 글자 조각·깨지는 벽(땅 조각으로 붙임)·보너스 방(결승 뒤 따로 둔 방). 공통 FailPanel·PauseOverlay에 extra 버튼 추가.
- 시뮬레이션: 새 규칙 19개 통과, 봇 정글 1~5 각 30/30, 무작위 입력 문제 0. 그림·소리는 임시(코드·이모지, 기존 소리 재사용).
- 다음: 아이폰에서 지도 걷기·얼굴·보스 손맛 확인 → 19-3c2 동굴 월드.
- 2026-12-26 19-3c2 동굴 월드: 코스 6~10(바위·천산갑·수레 판·어두운 판·보스 큰 박쥐 왕), 박쥐 퍼덕인 뒤 덮치기, 반딧불 친구, 무료 7스테이지. 보스는 boss.ts가 두더지·박쥐 왕을 고름.
- 시뮬레이션: 새 규칙 20개 통과, 봇 1~10 모두 클리어(9만 17/20), 무작위 입력 10코스 문제 0. 그림·소리는 임시.
- 다음: 아이폰에서 박쥐 덮치기·바위 타기·수레 점프·어두운 판·박쥐 왕 손맛 확인 → 19-3c3 폭포 월드.
- 2026-12-26 19-3c3 폭포 월드: 코스 11~15(물에 빠지면 -1, 떠내려가는 통나무, 솟구치는 물기둥, 거북, 보스 큰 악어거북 — 박혔을 때 머리 3번, 물결). 발판은 floaters.ts, 보스는 boss-turtle.ts.
- 시뮬레이션: 새 규칙 16개 통과, 봇 1~15 모두 클리어(9만 19/20), 무작위 입력 15코스 문제 0. 그림·소리는 임시.
- 다음: 아이폰에서 통나무 타기·물기둥 튀기·악어거북 손맛 확인 → 19-3c4 눈 덮인 산 월드.
- 2026-12-26 폭포 고침: 13코스 절벽에 묻힌 과일 2개 밖으로, 통나무는 물 위에 나온 부분만 밟힘(강둑 위로 안 끌려감), 점프 중 결승을 지나면 땅까지 떨어진 뒤 걸음, 마지막 목숨으로 물에 빠지면 실패 화면에서 캐릭터가 다시 보이던 것 고침(draw-player). 강가 거북 범위 줄임, 12코스 둘째 강 통나무 넓힘.
- 2026-12-26 19-3c4 눈 덮인 산 월드: 코스 16~20(얼음 관성 미끄러짐, 가시 덩굴 공 오감·굴러옴(무적), 큰 눈덩이, 보스 말벌 여왕 — 코코넛 5번, 맞을 때마다 졸개). thorns.ts·snowballs.ts·boss-queen.ts. 정글 모험 20스테이지 완성.
- 시뮬레이션: 새 규칙 22개 통과, 봇 1~20 모두 클리어(12는 16/20, 16은 18/20), 무작위 입력 20코스 문제 0. 그림·소리는 임시.
- 다음: 아이폰에서 얼음 손맛·가시 공·눈덩이·여왕 확인 → 19-3d 정글 모험 소리·그림·썸네일.
- 2026-12-28 가시 공에 닿으면 앱이 꺼지던 문제: damage.ts ↔ thorns·snowballs·boulders 파일 고리 때문에 worklet이 hurtPlayer를 빈 값으로 잡음. 다시 시작 코드를 respawn.ts로 떼어 고리를 없앰(src 전체 고리 0).
- 2026-12-28 구덩이에 빠지면 짝·든 것·탄 것과 함께 화면 밖까지 떨어짐(폭포는 물에 가라앉음), 결승을 지나도 든 물건을 끝까지 들고 들어감. 시험 rules7 9개 통과.
- 2026-12-28 월드 지도 길 방향을 월드마다 다르게 (worlds.ts: 정글 위로, 동굴 아래로, 폭포 오른쪽으로, 눈 산 반원). 19-3d 지도 배경 그림은 이 길에 맞춰 만들 것.
- 한 일: 정글 주인공·탈 동물 30장을 preview/jungle/에 넣음. 기준 idle 4장 후 포즈·시트. 초록 배경, 손·등 비움. 게임 코드는 안 건드림.
- 막힌 점: JPEG 초록은 완전 #00FF00 아님.
- 다음: 사용자가 따내 연결.
- 한 일: 두더지 걷기 3칸에 1칸의 실제 발을 옮겨 붙임(발밑 갈색, 발톱 3개씩). 머리·몸 크기, 키, 털색도 1칸에 맞춤. 교차 유지.
- 막힌 점: AI로 다시 그리면 발톱 수·발밑 색·털색이 매번 틀어짐.
- 다음: 발 같은 작은 수정은 다시 그리지 말고 맞는 칸에서 옮겨 붙인 뒤, 발을 확대해 발톱 수까지 세어 확인.
- 2026-12-28 19-3d ① 주인공 둘·탈 동물 그림 30장(48칸)을 게임에 연결. 크기·몸 중심은 sprite-poses.ts 표, 동작 고르기는 draw-player.ts. 던지기·떨어지기·동물 점프 동작이 새로 보임.
- 자르기: `npm run sprites -- jungle` (정글은 머리 자리를 맞추고 남은 초록을 모두 지움 → 초록이 든 그림(잎 등)은 NO_GREEN에 걸리니 주의).
- 멧돼지·캥거루는 사용자 요청으로 약 1.3배 크게 그림 (판정은 그대로, 앉는 높이 SEAT_RAISE).
- 2026-12-28 난이도 올림(6~20, 정글 1~5는 그대로): level.pace로 적·보스 시간만 빠르게(동굴 1.1, 폭포 1.15, 눈 산 1.2), 적 추가, 폭포 짝 상자 줄임, 눈 산은 짝 상자·깃발 1개씩, 통나무 조금 빠르고 좁게.
- 걷기 그림은 1초 약 8칸(WALK_STRIDE), 걸을 때 몸이 살짝 오르내림.
- 19-3d ② 적 8종 그림 32장 연결(draw-enemies.ts). 개구리·거북은 분홍 배경으로 만들고 cut-sprites의 GREEN_ART로 초록을 지우지 않음.
- 다음: 19-3d ② 보스 4마리 그림. 아이폰에서 크기·걷기 빠르기 확인 필요.
- 2026-12-28 한 일: 보스 4마리 그림 18장을 preview/jungle에 저장(그림문구-3-보스.md). cut-sprites 시험은 임시 폴더에서 통과(걷기 4칸·날갯짓 2칸), 게임 연결은 안 함.
- 막힌 점: 작은 거북 turtle-walk-sheet는 1칸과 3칸 다리가 거의 같음(다시 그려야 함). 두더지 대장은 걸을 때 팔이 움직이지 않음. (2026-12-30 boss-mole-idle·walk-sheet에서 손에서 나온 듯한 뒤쪽 팔을 지움 → 이미 잘랐다면 `npm run sprites -- jungle` 다시 실행)
- 다음: 보스 연결. 악어거북은 원본 등딱지 폭이 모두 600px이지만 자르면 긴 변 320에 맞춰 줄어 그림마다 달라지니, 그릴 때 등딱지 기준으로 크기를 맞출 것. 날갯짓은 칸 아래를 맞추므로 몸이 위아래로 튀는지 확인.
- 2026-12-30 19-3d ② 보스 그림 연결: 보스 4마리 26장(draw-boss.ts 하나로 합침, 코드 그림 파일 3개 삭제). 도트(codixel)는 시험만 하고 매끈한 원본으로 결정. 남은 것: 월드 지도·배경·아이템 그림, 소리, 썸네일.
- 2026-12-30 19-3d ② 정글 모험 캐릭터 그림 106장을 모두 도트로 바꿈(codixel). 점 크기는 모두 같음(sprite-poses.ts의 DOTS_PER_UNIT), 캐릭터마다 16색 이하. 적·거북 보스 걷기 간격은 발이 미끄러지지 않게 맞춤, 곰·다람쥐는 전에 정한 빠르기 그대로.
- 만드는 도구는 preview/jungle/codixel/tools(깃에는 안 올라감, export.js가 내보내기). `npm run sprites -- jungle`은 이제 배경·블록만 처리해 도트를 덮어쓰지 않음.
- 다음: 아이폰에서 점 선명도·발 빠르기 확인. 남은 것: 월드 지도·배경·아이템 그림, 소리, 썸네일.
- 2026-12-31 19-3d ③ 월드 지도 4장을 도트 그림으로 바꿈(map-images.ts), 눈 산은 꼭대기로 오르는 길로 변경, 깬 자리 몹도 도트, 자리 동그라미는 없앰. 길은 곡선(worlds.ts smoothPath).
- 지도 그림은 worlds.ts의 길에 맞춰 그려져 있음: 자리를 옮기면 preview/jungle/codixel/tools/map에서 그림도 다시 만들 것.
- 다음: 아이폰에서 지도 확인. 남은 것: 맵 구조, 배경·땅·아이템 그림, 소리, 썸네일.
- 2026-12-31 정글 월드 1~5 맵 전면 개편: 비탈(level.ts road), 위아래 화면(ceiling), 기둥·줄(climbs.ts), 비밀의 방 문(secret-doors.ts), 조각상, 도트 배경·땅(draw-stage-*), 네 발 달리기, 도는 아이템. 봇으로 1~4 클리어, 5~20은 바꾸기 전과 움직임 같음 확인.
- 웹에서는 액션 게임판이 안 나와서 그림은 CanvasKit으로 뽑아 확인함(preview/jungle/codixel/tools/sim/render.js). 아이폰에서 느려지지 않는지 아직 못 봄.
- 다음: 아이폰에서 해 보고 사용자가 말하는 곳 고치기. 남은 것: 다른 월드 맵 그림, 소리, 썸네일.
- 2026-12-31 1·2·4스테이지 깨지는 벽 비밀방을 모두 절벽 옆면으로 옮김(level.ts 벽의 cliff). 멧돼지 달리기를 원본의 뛰는 자세로 되돌림(tools/boargallop.js, export.js를 다시 돌리면 이것도 다시 돌릴 것).
- 2026-12-31 멧돼지 맵에는 밧줄 없음: 2스테이지 줄 → 징검다리, 1스테이지 기둥 → 디딤 야자수. rules8.js가 겹치면 실패로 알려 줌.
- 2027-01-01 탄 모습을 걸터앉은 그림으로(draw-riding.ts, tools/stage/riders.js → export-riding.js). 탄 채로 위에서 밟으면 말벌도 잡음. 다음: 공작새 그림이 오면 같은 도구로 태우기.
- 2027-01-01 멧돼지 들이받기 동작·충격 별(impacts.ts, draw-impacts.ts). 그림 도구: tools/boarbutt.js → tools/stage/burst.js, export-riding.js. 멈칫하는 동안 버튼을 누르면 바로 풀린다. 쿵 소리는 scripts/sounds/games/jungle.js의 ram.
- 2027-01-01 공작새(13·14스테이지, 톡톡 날기 무제한). 그림은 임시(tools/stage/peacock-temp.js): 사용자 그림 3장이 오면 도트로 바꿔 peacock-*.png를 덮고 export-riding.js peacock을 다시 돌린다.
- 2027-01-01 밤비를 만듦(draw-rain.ts, 코스에 nightFrom을 넣으면 내림. 4스테이지에서는 빼고 다른 월드에서 쓰기로 함, 그림은 preview/jungle/codixel/tools/stage/rain/rainart.js). 순서: 공작새 멈추고 정글 월드 1~5부터 끝낸다. 남은 것: 5스테이지, 2스테이지 벌, 4스테이지 비밀방 출구, 정글 소리.
- 2027-01-01 5스테이지 개편(boss-mole.ts, stalactites.ts, draw-lair.ts, walls.ts의 enter 문). 봇 60판 모두 이김, 돌진 피할 틈 0.5초 이상, 아이폰 손맛은 아직. 그림 도구는 preview/jungle/codixel/tools/stage/lair. 정글 월드 남은 것: 정글 전용 음악·효과음.
- 2027-01-01 쇠통(carry-specs.ts, draw-barrel.ts)과 해바라기씨를 넣음. 물건 크기는 carryRadius(kind)로 읽는다. 보스 싸움터는 나무통(kind 'wood'), 보스가 통에 맞는 판정은 boss-barrel.ts. 그림 도구: codixel/tools/stage의 drum.js, wood.js, hug.js, boxhug.js(짝 상자), seed.js.
- 2027-01-01 정글 월드 곡 2개와 효과음 35개(멧돼지·캥거루 발소리, 적 공격 포함). 악기는 scripts/sounds/instruments.js, 곡은 songs/jungle.js, 고르기는 jungle/sounds.ts jungleMusicFor(다른 월드는 아직 null). 귀로 들은 확인은 아이폰에서 남음.
- 2027-01-01 정글 교대 버튼이 안 눌리던 것 고침: GameTopBar 가운데 칸(hud)은 pointerEvents none이라 버튼을 두면 안 눌린다. 게임판 위로 옮기고 제스처로 받음(swap-button.tsx).
- 2027-01-01 정글 조작 버튼 그림(button-icons.ts): 점프·구르기는 앞 주인공이 뛰는·구르는 그림, 던지기는 든 물건(쇠통·나무통·상자), 탔을 때는 그 동물. 이모티콘은 안 쓴다(사용자 결정). 그림은 buttons/에 게임 도트 4배.
- 2027-01-01 정글 곰 점프를 한 가지 높이로(heroes.ts holdJump). 날다람쥐·탄 동물은 그대로. 적을 밟을 때 누르고 있으면 더 튕기는 것은 그대로 둠.
- 2027-01-01 동굴 6스테이지 새로 만듦(scene 'amber', tires.ts, 뱀·도마뱀, roofs, 박쥐 roost). 봇이 곰 혼자 2판 모두 완주, 아이폰 확인은 아직. 그림 도구는 preview/jungle/codixel/tools/stage/amber. 다음: 비밀의 방 3개 이미지를 받으면 절벽 옆면 2000·3080·4640에.
- 2027-01-01 6스테이지 첫 번째 비밀의 방(bonusRooms의 exit·width·start = 시간 제한 없이 걸어 나가는 긴 방, draw-room-holes.ts). 날다람쥐는 통을 안고 닿으면 벽이 열림(carry.ts smashWallWithHeld). 그림 도구: codixel/tools/stage/violet. 다음: 두 번째·세 번째 방 이미지.
- 2027-01-01 던지는 통은 나무통이 기본, 쇠통은 level의 ironBarrels를 켠 2스테이지(쇠통 언덕)만. 벽을 나무통으로 뚫으면 나무 조각이 튄다(wood-shards).
- 2027-01-01 6스테이지 두 번째 비밀의 방(levels/level-6-room-2.ts, cannons의 look 'barrel'·room, room-change.ts 화면 전환, cannon-smoke.ts). 그림 도구: codixel/tools/stage/barrel. 아이폰 확인 전. 다음: 세 번째 방 이미지(절벽 2000·3080·4640 비어 있음).
- 2027-01-01 6스테이지 세 번째 비밀의 방(levels/level-6-room-3.ts, tires의 isle, room-shade.ts 색 거르기로 어둡게). 그림 도구: codixel/tools/stage/tire-isle, 시험: codixel/tools/sim/all16.sh. 아이폰 확인 전. 6스테이지 비밀의 방 3개 끝.
- 2027-01-01 세 번째 비밀의 방에서 앱이 꺼지던 것 고침: worklet 함수의 기본값에 바깥 상수(tint = TINT)를 쓰면 실기에서만 오류. 앱과 같은 변환으로 돌리는 시험: codixel/tools/sim-ui (build-ui.js → rooms.js).
- 2027-01-01 세 번째 비밀의 방 출구: 4150 절벽을 뚫고 구르며 날아 나옴(room-blast.ts, 방 자료의 blast). 내리면 4369, 1초 무적. 4150은 점프로 못 되돌아 올라감(전부터). 시험: sim-ui/all.sh. 아이폰 확인 전.
- 2027-01-01 나무통은 던지면 땅·벽·적에 처음 닿을 때 깨지고 쇠통만 굴러감(carry.ts). 쇠통은 2스테이지만, 6스테이지 아랫길도 나무통. 시험: sim/rules18.js, 보스는 sim/boss18.js. 아이폰 확인 전.
- 2027-01-01 정글 그림 256장을 폴더로 정리(characters·rides·mobs·bosses·items·effects·worlds/<월드>). preview의 원본·미리보기도 같은 폴더. 그림 도구는 tools/where.js가 이름으로 새 자리를 찾아 준다.
- 2027-01-02 7스테이지 "천산갑 굴"을 불 꺼진 광산으로 새로 만듦: go-stop.ts(통 10개, 4초), guard.ts(못 잡는 파수꾼), draw-mine.ts, draw-mine-light.ts(어두운 막을 하드라이트로 겹치는 빛), 떠다니는 바위섬은 floaters.ts의 isle(길이 7312). 그림 도구 codixel/tools/stage/mine, 시험 sim/rules19.js, 그리기는 sim-ui/draw-all.js. 비밀의 방은 아직 없음. 아이폰에서 빛 그리기 속도·색 확인 전.
- 2027-01-02 7스테이지 첫 번째 비밀의 방(level-7-room-1.ts, 입구 3240 절벽). 대포에 shots(들어갈 때마다 쏘는 방향 목록), 방에 drop(공중에서 떨어져 나옴)·follow(쏘는 대로 화면이 따라감)를 더함. 그림 도구 stage/mine/room.js·export-room.js, 시험 sim/rules20.js. 아이폰 확인 전.
