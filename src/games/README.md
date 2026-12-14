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
