// 러너 소리 → assets/sounds/games/runner/

const { composeLoop } = require('../music');
const { mix, tone } = require('../synth');

module.exports = {
  effects: {
    // 점프
    jump: () =>
      tone({ freq: 300, toFreq: 750, duration: 0.14, type: 'square', volume: 0.2, release: 0.05 }),

    // 2단 점프: 더 높게 올라가는 음 두 개
    doubleJump: () =>
      mix(0.18, [
        { at: 0, samples: tone({ freq: 500, toFreq: 1000, duration: 0.09, type: 'square', volume: 0.16, release: 0.04 }) },
        { at: 0.06, samples: tone({ freq: 800, toFreq: 1500, duration: 0.12, type: 'square', volume: 0.14, release: 0.06 }) },
      ]),

    // 장애물에 부딪힘
    hit: () =>
      mix(0.16, [
        { at: 0, samples: tone({ duration: 0.14, type: 'noise', lowpass: 0.5, volume: 0.45, release: 0.1, seed: 3 }) },
        { at: 0, samples: tone({ freq: 180, toFreq: 90, duration: 0.16, type: 'square', volume: 0.2, release: 0.1 }) },
      ]),
  },

  // 신나게 달리는 곡: F - G - Em - Am, 달리는 베이스와 16분음표
  music: () =>
    composeLoop({
      bpm: 140,
      bars: [
        ['F2', ['F5', 'A5', 'C6', 'A5']],
        ['G2', ['G5', 'B5', 'D6', 'B5']],
        ['E2', ['E5', 'G5', 'B5', 'G5']],
        ['A2', ['A5', 'C6', 'E6', 'C6']],
        ['F2', ['C6', 'A5', 'F5', 'A5']],
        ['G2', ['D6', 'B5', 'G5', 'B5']],
        ['E2', ['B5', 'G5', 'E5', 'G5']],
        ['A2', ['E6', 'C6', 'A5', 'E5']],
      ],
      bassHits: 8,
      bassVolume: 0.3,
      leadVolume: 0.06,
      leadSteps: 16,
      hatSteps: 8,
    }),
};
