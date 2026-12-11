// 여러 게임과 화면이 함께 쓰는 효과음 → assets/sounds/common/<이름>.wav

const { mix, sequence, tone } = require('./synth');

module.exports = {
  effects: {
    // 버튼, 칸 누르기
    tap: () => tone({ freq: 880, duration: 0.05, type: 'sine', volume: 0.5, release: 0.04 }),

    // 별 하나 획득
    star: () =>
      mix(0.25, [
        { at: 0, samples: tone({ note: 'E6', duration: 0.08, type: 'sine', volume: 0.4 }) },
        { at: 0.06, samples: tone({ note: 'B6', duration: 0.19, type: 'sine', volume: 0.4, release: 0.15 }) },
      ]),

    // 스테이지 클리어 팡파르
    clear: () =>
      sequence(
        [{ note: 'C5' }, { note: 'E5' }, { note: 'G5' }, { note: 'C6', duration: 0.45, release: 0.3 }],
        { gap: 0.11, duration: 0.12, type: 'square', volume: 0.22, release: 0.05 },
      ),

    // 실패, 게임 오버
    fail: () =>
      sequence([{ note: 'G4' }, { note: 'D#4' }, { note: 'C4', duration: 0.4, release: 0.3 }], {
        gap: 0.16,
        duration: 0.17,
        type: 'triangle',
        volume: 0.45,
        release: 0.06,
      }),
  },
};
