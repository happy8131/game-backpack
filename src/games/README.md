# src/games

게임 하나당 폴더 하나(`src/games/<게임이름>/`)로 독립된 모듈을 만든다.
게임 이미지와 소리 파일은 앱 안에 포함하고, 서버에서 내려받지 않는다.

게임 폴더 안도 역할별 파일로 나눈다 (예: 틱택토).

| 파일 | 역할 |
| --- | --- |
| `logic.ts` | 규칙 (화면과 무관한 순수 함수) |
| `ai.ts` 등 | 규칙 외 계산 |
| `use-<게임>.ts` | 게임 진행 상태 훅 |
| `sounds.ts` | 이 게임의 효과음 묶음과 배경음 (`src/feedback` 사용) |
| `*-view.tsx`, `*-switch.tsx` 등 | 화면 조각 |
| `<게임>-game.tsx` | 조각을 모아 그리는 화면 |

새 게임은 `registry.tsx`에 화면과 배경음을 등록한다.

## 스테이지 게임 공통 (짝 맞추기, 불 끄기 등)
- `stages.ts`: 스테이지 정의, 별 1~3개 계산, 차례대로 열기
- `stage-progress.ts`: 스테이지별 최고 기록 (`useStageResults`, `recordStageResult`)
- `use-countdown.ts`: 제한 시간
- `ui/`: 스테이지 탭(`stage-picker`), 클리어 패널(`clear-panel`), 결과 패널 틀(`result-overlay`), 별 표시

## 액션 게임 공통 (`action/`, 러너·비행기 슈팅)
Skia 캔버스에 그리고, 게임 반복은 reanimated로 UI 스레드에서 돈다. 웹은 지원하지 않는다(`game-canvas.web.tsx`는 안내만).

| 파일 | 역할 |
| --- | --- |
| `use-game-loop.ts` | 매 프레임 `step(world, dt, touch, events)` 실행, events는 JS로 전달 (소리·점수) |
| `game-canvas.tsx` | 세계를 화면 크기에 맞춰 그리기, 터치를 세계 좌표로 바꿔 입력에 넣기 |
| `touch-input.ts` | 누름 횟수·드래그 이동량·손가락 위치 |
| `collision.ts` | 사각형·원 충돌 판정 (worklet) |
| `viewport.ts` | 고정 세계 크기 ↔ 화면 크기 |
| `drawing.ts` | 코드로 그리기 도구 (사각형·원·다각형·테두리 원·선) |
| `particles.ts` | 조각 효과 (흙먼지·폭발·색종이) 만들기·움직이기·그리기 |
| `rings.ts` | 충격파 고리 효과 |
| `use-pause.ts`, `ui/` | 일시정지 (앱 백그라운드면 자동), 일시정지 버튼·화면, 시작 안내(`start-hint`), 하트 상태 줄(`heart-hud`) |

게임 하나는 `world.ts`(상태) · `step.ts`(규칙, worklet) · `draw.ts`(그리기, worklet) · `<게임>-game.tsx`(화면)로 나눈다.
규칙이 길면 step에서 부르는 파일로 더 나눈다 (예: 비행기 슈팅은 `player`·`enemies`·`enemy-behaviors`·`enemy-fire`·`boss`·`boss-patterns`·`bullets`·`combat`, 무리 모양은 `waves`·`formations`, 그리기는 `draw-*.ts`).
