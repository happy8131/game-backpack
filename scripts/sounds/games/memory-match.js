// 짝 맞추기 소리 → assets/sounds/games/memory-match/

const { composeLoop } = require('../music');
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

  // 밝고 가벼운 곡: C - Am - F - G 를 두 번, 8분음표 아르페지오
  music: () =>
    composeLoop({
      bpm: 112,
      bars: [
        ['C3', ['C5', 'E5', 'G5', 'E5']],
        ['A2', ['A4', 'C5', 'E5', 'C5']],
        ['F2', ['F4', 'A4', 'C5', 'A4']],
        ['G2', ['G4', 'B4', 'D5', 'B4']],
        ['C3', ['E5', 'G5', 'C6', 'G5']],
        ['A2', ['E5', 'A5', 'C6', 'A5']],
        ['F2', ['F5', 'A5', 'C6', 'A5']],
        ['G2', ['D5', 'G5', 'B5', 'D5']],
      ],
    }),
};
