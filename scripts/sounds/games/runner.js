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

    // 스프링 발판: 위로 휘어 오르는 "뾰옹"
    spring: () =>
      tone({ freq: 220, toFreq: 1100, duration: 0.28, type: 'sine', volume: 0.3, release: 0.1 }),

    // 물에 빠짐: 첨벙
    splash: () =>
      mix(0.4, [
        { at: 0, samples: tone({ duration: 0.35, type: 'noise', lowpass: 0.35, volume: 0.4, attack: 0.005, release: 0.25, seed: 21 }) },
        { at: 0, samples: tone({ freq: 400, toFreq: 120, duration: 0.25, type: 'sine', volume: 0.2, release: 0.15 }) },
      ]),

    // 동전 줍기: 짧고 밝은 두 음 (자주 나므로 작게)
    coin: () =>
      mix(0.12, [
        { at: 0, samples: tone({ freq: 1320, duration: 0.05, type: 'square', volume: 0.09, release: 0.02 }) },
        { at: 0.045, samples: tone({ freq: 1760, duration: 0.07, type: 'square', volume: 0.08, release: 0.04 }) },
      ]),

    // 숙이기: 바닥을 쓸며 미끄러지는 소리
    slide: () =>
      tone({ duration: 0.22, type: 'noise', lowpass: 0.25, volume: 0.25, attack: 0.01, release: 0.12, seed: 9 }),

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
