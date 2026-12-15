// 비행기 슈팅 소리 → assets/sounds/games/sky-shooter/

const { composeLoop } = require('../music');
const { mix, tone } = require('../synth');

module.exports = {
  effects: {
    // 총알 발사 (자주 나므로 작고 짧게)
    shoot: () =>
      tone({ freq: 1400, toFreq: 500, duration: 0.07, type: 'square', volume: 0.12, release: 0.03 }),

    // 내 비행기 피격
    hit: () =>
      mix(0.16, [
        { at: 0, samples: tone({ duration: 0.14, type: 'noise', lowpass: 0.5, volume: 0.45, release: 0.1, seed: 3 }) },
        { at: 0, samples: tone({ freq: 180, toFreq: 90, duration: 0.16, type: 'square', volume: 0.2, release: 0.1 }) },
      ]),

    // 보스 등장 경고: 높고 낮은 음이 번갈아 나는 사이렌 두 번
    bossWarning: () =>
      mix(1.2, [0, 0.3, 0.6, 0.9].map((at, i) => ({
        at,
        samples: tone({ freq: i % 2 === 0 ? 880 : 660, duration: 0.26, type: 'square', volume: 0.16, release: 0.05 }),
      }))),

    // 적 격추, 보스 처치
    explosion: () =>
      mix(0.6, [
        { at: 0, samples: tone({ duration: 0.6, type: 'noise', lowpass: 0.12, volume: 0.8, attack: 0.002, release: 0.5, seed: 11 }) },
        { at: 0, samples: tone({ freq: 120, toFreq: 40, duration: 0.4, type: 'sine', volume: 0.4, release: 0.3 }) },
      ]),
  },

  // 긴장감 있는 곡: Am - Am - F - E (단조), 톱니파 리드와 8분음표 베이스
  music: () =>
    composeLoop({
      bpm: 128,
      bars: [
        ['A2', ['A4', 'C5', 'E5', 'A5']],
        ['A2', ['G5', 'E5', 'C5', 'E5']],
        ['F2', ['F4', 'A4', 'C5', 'F5']],
        ['E2', ['E5', 'B4', 'G#4', 'B4']],
        ['A2', ['A5', 'E5', 'C5', 'E5']],
        ['A2', ['C6', 'A5', 'E5', 'A5']],
        ['F2', ['A5', 'F5', 'C5', 'F5']],
        ['E2', ['G#5', 'E5', 'B4', 'E5']],
      ],
      bassWave: 'saw',
      bassVolume: 0.18,
      bassHits: 8,
      leadWave: 'saw',
      leadVolume: 0.07,
      leadSteps: 8,
      hatSteps: 8,
    }),
};
