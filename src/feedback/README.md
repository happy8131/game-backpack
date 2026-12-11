# src/feedback

효과음, 진동, 배경음 공통 기능. 게임은 이 폴더의 `index.ts`에서 내보낸 것만 쓴다.

- `playSound('match')`: 효과음 재생 (목록은 `sounds.ts`)
- `vibrate('success')`: 진동 (`selection`, `light`/`medium`/`heavy`, `success`/`warning`/`error`)
- `useBackgroundMusic('main')`: 화면이 떠 있는 동안 배경음 반복
- 설정 화면의 효과음·배경음·진동 켜기/끄기는 기기에 저장되고, 꺼져 있으면 위 함수가 아무것도 하지 않는다.

## 소리 만들기

소리 파일은 외부 소재 없이 `scripts/generate-sounds.js`에서 코드로 합성한다 (라이선스 확인 불필요).
소리를 바꾸거나 추가하려면 스크립트를 고치고 `npm run sounds`를 실행한 뒤,
새 소리는 `sounds.ts` 목록에도 추가한다. 소재가 아직 없으면 값을 `null`로 두면 조용히 넘어간다.
