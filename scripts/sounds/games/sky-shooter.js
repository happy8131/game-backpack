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

    // 레이저 모으기: 점점 높아지는 떨리는 음
    laserCharge: () =>
      tone({ freq: 300, toFreq: 1300, duration: 0.85, type: 'square', volume: 0.08, attack: 0.05, release: 0.08 }),

    // 레이저 발사: 낮게 웅웅거리는 소리와 지글거리는 잡음
    laserFire: () =>
      mix(0.7, [
        { at: 0, samples: tone({ freq: 95, toFreq: 70, duration: 0.7, type: 'saw', volume: 0.22, attack: 0.01, release: 0.2 }) },
        { at: 0, samples: tone({ duration: 0.7, type: 'noise', lowpass: 0.35, volume: 0.25, attack: 0.01, release: 0.25, seed: 21 }) },
      ]),

    // 파워업 먹기: 빠르게 오르는 네 음
    powerUp: () =>
      mix(0.4, [523, 659, 784, 1047].map((freq, i) => ({
        at: i * 0.06,
        samples: tone({ freq, duration: 0.12, type: 'square', volume: 0.12, release: 0.06 }),
      }))),

    // 하트 먹기: 따뜻하게 오르는 화음
    heal: () =>
      mix(0.5, [
        { at: 0, samples: tone({ freq: 660, duration: 0.18, type: 'triangle', volume: 0.2, release: 0.1 }) },
        { at: 0.1, samples: tone({ freq: 880, duration: 0.18, type: 'triangle', volume: 0.2, release: 0.1 }) },
        { at: 0.2, samples: tone({ freq: 1320, duration: 0.28, type: 'triangle', volume: 0.18, release: 0.16 }) },
      ]),

    // 필살기 게이지가 다 참: 높은 띵-띵
    specialReady: () =>
      mix(0.35, [
        { at: 0, samples: tone({ freq: 1175, duration: 0.12, type: 'triangle', volume: 0.18, release: 0.08 }) },
        { at: 0.12, samples: tone({ freq: 1568, duration: 0.2, type: 'triangle', volume: 0.18, release: 0.12 }) },
      ]),

    // 필살기: 위로 쓸어 올리는 소리 뒤 크게 터지는 폭발
    special: () =>
      mix(1.1, [
        { at: 0, samples: tone({ freq: 200, toFreq: 1600, duration: 0.25, type: 'saw', volume: 0.12, attack: 0.01, release: 0.05 }) },
        { at: 0.22, samples: tone({ duration: 0.85, type: 'noise', lowpass: 0.15, volume: 0.85, attack: 0.002, release: 0.7, seed: 41 }) },
        { at: 0.22, samples: tone({ freq: 90, toFreq: 30, duration: 0.7, type: 'sine', volume: 0.5, release: 0.5 }) },
      ]),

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
