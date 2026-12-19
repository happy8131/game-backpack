// 러너 소리 → assets/sounds/games/runner/

const { composeLoop } = require('../music');
const { mix, tone } = require('../synth');

module.exports = {
  effects: {
    // 점프
    jump: () =>
      tone({ freq: 300, toFreq: 750, duration: 0.14, type: 'square', volume: 0.2, release: 0.05 }),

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

    // 장애물에 부딪힘
    hit: () =>
      mix(0.16, [
        { at: 0, samples: tone({ duration: 0.14, type: 'noise', lowpass: 0.5, volume: 0.45, release: 0.1, seed: 3 }) },
        { at: 0, samples: tone({ freq: 180, toFreq: 90, duration: 0.16, type: 'square', volume: 0.2, release: 0.1 }) },
      ]),

    // ---- 러너 개편 2 (2026-12-20 18-5f) ----

    // 도토리 던지기: 짧게 휙 (자주 나므로 작게)
    throw: () =>
      tone({ duration: 0.09, type: 'noise', lowpass: 0.6, volume: 0.16, attack: 0.005, release: 0.06, seed: 41 }),

    // 몹 잡기: 통통 튀며 올라가는 "뽁"
    defeat: () =>
      mix(0.22, [
        { at: 0, samples: tone({ freq: 520, toFreq: 980, duration: 0.09, type: 'square', volume: 0.14, release: 0.04 }) },
        { at: 0.07, samples: tone({ freq: 1180, duration: 0.11, type: 'triangle', volume: 0.14, release: 0.07 }) },
      ]),

    // 장애물에 부딪혀 휘청: 둔하게 "쿵"
    stumble: () =>
      mix(0.22, [
        { at: 0, samples: tone({ freq: 140, toFreq: 70, duration: 0.18, type: 'sine', volume: 0.35, release: 0.12 }) },
        { at: 0, samples: tone({ duration: 0.1, type: 'noise', lowpass: 0.3, volume: 0.25, release: 0.08, seed: 17 }) },
      ]),

    // 아이템(전기자전거·번개 운동화) 얻기: 빠르게 오르는 네 음
    item: () =>
      mix(0.42, [523, 659, 784, 1047].map((freq, i) => ({
        at: i * 0.065,
        samples: tone({ freq, duration: 0.12, type: 'square', volume: 0.12, release: 0.06 }),
      }))),

    // 보스 등장: 낮게 울리는 북 두 번과 높은 경고음
    bossAppear: () =>
      mix(1.0, [
        { at: 0, samples: tone({ freq: 90, toFreq: 55, duration: 0.3, type: 'sine', volume: 0.45, release: 0.2 }) },
        { at: 0.35, samples: tone({ freq: 90, toFreq: 55, duration: 0.3, type: 'sine', volume: 0.45, release: 0.2 }) },
        { at: 0.2, samples: tone({ freq: 660, duration: 0.18, type: 'square', volume: 0.1, release: 0.05 }) },
        { at: 0.55, samples: tone({ freq: 880, duration: 0.3, type: 'square', volume: 0.1, release: 0.12 }) },
      ]),

    // 보스 맞힘: 짧고 단단한 "탁"
    bossHit: () =>
      mix(0.14, [
        { at: 0, samples: tone({ freq: 320, toFreq: 160, duration: 0.1, type: 'square', volume: 0.18, release: 0.06 }) },
        { at: 0, samples: tone({ duration: 0.06, type: 'noise', lowpass: 0.7, volume: 0.2, release: 0.04, seed: 5 }) },
      ]),

    // 보스 쓰러뜨림: 크게 터진 뒤 밝게 오르는 화음
    bossDefeat: () =>
      mix(1.3, [
        { at: 0, samples: tone({ duration: 0.5, type: 'noise', lowpass: 0.4, volume: 0.4, attack: 0.005, release: 0.4, seed: 29 }) },
        { at: 0, samples: tone({ freq: 160, toFreq: 50, duration: 0.45, type: 'sine', volume: 0.35, release: 0.3 }) },
        ...[523, 659, 784, 1047].map((freq, i) => ({
          at: 0.45 + i * 0.1,
          samples: tone({ freq, duration: 0.3, type: 'triangle', volume: 0.16, release: 0.2 }),
        })),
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
