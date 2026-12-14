// 짝 맞추기 소리 → assets/sounds/games/memory-match/
// 배경음은 없음 (2026-12-14 결정: 게임과 어울리지 않아 뺌)
// 배경음은 없음 (2026-12-14 결정: 게임과 어울리지 않아 뺌)

const { mix, sequence, tone } = require('../synth');

module.exports = {
  effects: {
    // 카드 뒤집기: 짧은 바람 소리 + 올라가는 음
    flip: () =>
      mix(0.12, [
        { at: 0, samples: tone({ duration: 0.09, type: 'noise', lowpass: 0.25, volume: 0.35, release: 0.07, seed: 7 }) },
        { at: 0, samples: tone({ freq: 500, toFreq: 900, duration: 0.08, type: 'triangle', volume: 0.3 }) },
      ]),

    // 짝 맞춤
    match: () =>
      sequence([{ note: 'C6' }, { note: 'E6' }, { note: 'G6', duration: 0.18 }], {
        gap: 0.07,
        duration: 0.09,
        type: 'triangle',
        volume: 0.45,
        release: 0.06,
      }),

    // 짝이 아님
    mismatch: () =>
      tone({ freq: 220, toFreq: 150, duration: 0.2, type: 'square', volume: 0.22, release: 0.08 }),
  },
};
