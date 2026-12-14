# src/feedback

효과음, 진동, 배경음 공통 기능. 게임을 모르는 공통 엔진이고, 게임별 소리 목록은 각 게임 폴더에 둔다.

| 파일 | 역할 |
| --- | --- |
| `settings.ts` | 효과음·배경음·진동 켜기/끄기 (기기에 저장, 기본 켬) |
| `sound-set.ts` | 효과음 묶음 만들기 `createSoundSet`, 게임 화면 동안 불러 두기 `useSoundSet` |
| `common-sounds.ts` | 여러 게임이 함께 쓰는 효과음 (tap, star, clear, fail) |
| `haptics.ts` | 진동 `vibrate('success')` |
| `music.ts` | 배경음 재생기 (한 곡씩, 앱 백그라운드·설정 변경 반영) |
| `use-background-music.ts` | 화면이 떠 있는 동안 배경음 반복 |
| `start.ts` | 앱 시작 시 한 번: 소리 모드, 공통 효과음 미리 불러오기 |

## 게임에서 쓰는 법

```ts
// src/games/<게임>/sounds.ts
export const lightsOffSounds = createSoundSet({
  lightOn: require('@/assets/sounds/games/lights-off/lightOn.wav'),
});
// 배경음이 있는 게임만 (예: 러너)
export const RUNNER_MUSIC = require('@/assets/sounds/games/runner/bgm.wav');
```

- 게임 컴포넌트에서 `useSoundSet(lightsOffSounds)` 후 `lightsOffSounds.play('lightOn')`
- 배경음은 `src/games/registry.tsx`에 `music`으로 등록하면 게임 화면이 알아서 튼다 (배경음이 없는 게임은 `null`)
- 설정이 꺼져 있거나 소재가 없으면(`null`) 조용히 넘어간다

## 소리 만들기

외부 소재 없이 코드로 합성한다 (라이선스 확인 불필요). `npm run sounds`로 다시 만든다.

- `scripts/sounds/synth.js` 음 합성 도구, `music.js` 반복 곡 작곡, `wav.js` 파일 저장
- `scripts/sounds/common.js` → `assets/sounds/common/`
- `scripts/sounds/games/<게임 id>.js` → `assets/sounds/games/<게임 id>/` (효과음 + `bgm.wav`)
