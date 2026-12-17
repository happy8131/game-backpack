// 버블 해달 소리 → assets/sounds/games/bubble-otter/

const { composeLoop } = require('../music');
const { mix, tone } = require('../synth');

module.exports = {
  effects: {
    // 점프: 통통 튀는 짧은 오름
    jump: () => tone({ freq: 360, toFreq: 720, duration: 0.12, type: 'square', volume: 0.16, release: 0.05 }),

    // 방울 쏘기: 입으로 "뽀옥" 부는 소리
    shoot: () =>
      mix(0.14, [
        { at: 0, samples: tone({ freq: 900, toFreq: 520, duration: 0.1, type: 'sine', volume: 0.25, release: 0.05 }) },
        { at: 0, samples: tone({ duration: 0.06, type: 'noise', lowpass: 0.2, volume: 0.08, release: 0.04, seed: 5 }) },
      ]),

    // 빈 방울 터짐: 작고 가벼운 "퐁"
    pop: () => tone({ freq: 1400, toFreq: 700, duration: 0.07, type: 'sine', volume: 0.18, release: 0.04 }),

    // 방울 밟고 튀어 오름
    bounce: () => tone({ freq: 260, toFreq: 900, duration: 0.18, type: 'sine', volume: 0.24, release: 0.08 }),

    // 적 가두기: 물속에서 꾸르륵 오르는 두 음
    trap: () =>
      mix(0.2, [
        { at: 0, samples: tone({ freq: 520, toFreq: 780, duration: 0.1, type: 'triangle', volume: 0.25, release: 0.05 }) },
        { at: 0.07, samples: tone({ freq: 780, toFreq: 1040, duration: 0.12, type: 'triangle', volume: 0.22, release: 0.06 }) },
      ]),

    // 잡기 (갇힌 방울 터뜨림): 밝게 튀는 세 음
    kill: () =>
      mix(0.26, [
        { at: 0, samples: tone({ freq: 880, duration: 0.07, type: 'square', volume: 0.14, release: 0.03 }) },
        { at: 0.06, samples: tone({ freq: 1175, duration: 0.07, type: 'square', volume: 0.13, release: 0.03 }) },
        { at: 0.12, samples: tone({ freq: 1568, duration: 0.12, type: 'square', volume: 0.12, release: 0.06 }) },
      ]),

    // 간식 줍기
    treat: () =>
      mix(0.12, [
        { at: 0, samples: tone({ freq: 1320, duration: 0.05, type: 'square', volume: 0.09, release: 0.02 }) },
        { at: 0.045, samples: tone({ freq: 1980, duration: 0.07, type: 'square', volume: 0.08, release: 0.04 }) },
      ]),

    // 적이 방울에서 빠져나옴: 낮게 깨지는 소리
    escape: () =>
      mix(0.22, [
        { at: 0, samples: tone({ freq: 400, toFreq: 160, duration: 0.2, type: 'square', volume: 0.16, release: 0.1 }) },
        { at: 0, samples: tone({ duration: 0.1, type: 'noise', lowpass: 0.5, volume: 0.15, release: 0.08, seed: 8 }) },
      ]),

    // 맞음
    hit: () =>
      mix(0.18, [
        { at: 0, samples: tone({ duration: 0.14, type: 'noise', lowpass: 0.5, volume: 0.4, release: 0.1, seed: 3 }) },
        { at: 0, samples: tone({ freq: 200, toFreq: 90, duration: 0.16, type: 'square', volume: 0.2, release: 0.1 }) },
      ]),

    // 물살 경고: 낮게 울리는 두 번 경보
    hurry: () =>
      mix(0.7, [
        { at: 0, samples: tone({ freq: 330, toFreq: 440, duration: 0.25, type: 'square', volume: 0.18, release: 0.08 }) },
        { at: 0.35, samples: tone({ freq: 330, toFreq: 440, duration: 0.25, type: 'square', volume: 0.18, release: 0.08 }) },
      ]),

    // 보스: 가시 던지기, 뛰어올랐다 쿵 착지, 방울에 맞음, 쓰러짐
    bossThrow: () => tone({ freq: 600, toFreq: 300, duration: 0.15, type: 'triangle', volume: 0.2, release: 0.06 }),
    bossLand: () =>
      mix(0.35, [
        { at: 0, samples: tone({ freq: 120, toFreq: 50, duration: 0.3, type: 'sine', volume: 0.45, release: 0.2 }) },
        { at: 0, samples: tone({ duration: 0.2, type: 'noise', lowpass: 0.3, volume: 0.3, release: 0.15, seed: 13 }) },
      ]),
    bossHit: () => tone({ freq: 500, toFreq: 250, duration: 0.09, type: 'square', volume: 0.18, release: 0.04 }),
    bossDefeated: () =>
      mix(0.9, [
        { at: 0, samples: tone({ duration: 0.5, type: 'noise', lowpass: 0.4, volume: 0.4, release: 0.35, seed: 17 }) },
        { at: 0.1, samples: tone({ freq: 523, duration: 0.15, type: 'square', volume: 0.14, release: 0.05 }) },
        { at: 0.25, samples: tone({ freq: 659, duration: 0.15, type: 'square', volume: 0.14, release: 0.05 }) },
        { at: 0.4, samples: tone({ freq: 784, duration: 0.15, type: 'square', volume: 0.14, release: 0.05 }) },
        { at: 0.55, samples: tone({ freq: 1047, duration: 0.3, type: 'square', volume: 0.14, release: 0.15 }) },
      ]),

    // 물대포 먹기: 빠르게 오르는 네 음
    powerUp: () =>
      mix(0.4, [
        { at: 0, samples: tone({ freq: 523, duration: 0.08, type: 'square', volume: 0.13, release: 0.03 }) },
        { at: 0.07, samples: tone({ freq: 659, duration: 0.08, type: 'square', volume: 0.13, release: 0.03 }) },
        { at: 0.14, samples: tone({ freq: 784, duration: 0.08, type: 'square', volume: 0.13, release: 0.03 }) },
        { at: 0.21, samples: tone({ freq: 1047, duration: 0.16, type: 'square', volume: 0.13, release: 0.08 }) },
      ]),

    // 물대포 쏘기: 쏴아 하는 물소리
    jet: () =>
      mix(0.22, [
        { at: 0, samples: tone({ duration: 0.2, type: 'noise', lowpass: 0.25, volume: 0.35, attack: 0.005, release: 0.12, seed: 31 }) },
        { at: 0, samples: tone({ freq: 700, toFreq: 300, duration: 0.15, type: 'sine', volume: 0.12, release: 0.08 }) },
      ]),

    // 하트 먹기: 따뜻하게 오르는 화음
    heal: () =>
      mix(0.5, [
        { at: 0, samples: tone({ freq: 660, duration: 0.18, type: 'triangle', volume: 0.2, release: 0.1 }) },
        { at: 0.1, samples: tone({ freq: 880, duration: 0.18, type: 'triangle', volume: 0.2, release: 0.1 }) },
        { at: 0.2, samples: tone({ freq: 1320, duration: 0.28, type: 'triangle', volume: 0.18, release: 0.16 }) },
      ]),
  },

  // 해변의 통통 튀는 곡: C - Am - F - G, 느긋한 베이스와 8분음표 아르페지오
  music: () =>
    composeLoop({
      bpm: 120,
      bars: [
        ['C3', ['C5', 'E5', 'G5', 'E5']],
        ['A2', ['A4', 'C5', 'E5', 'C5']],
        ['F2', ['F4', 'A4', 'C5', 'A4']],
        ['G2', ['G4', 'B4', 'D5', 'B4']],
        ['C3', ['E5', 'G5', 'C6', 'G5']],
        ['A2', ['C5', 'E5', 'A5', 'E5']],
        ['F2', ['A4', 'C5', 'F5', 'C5']],
        ['G2', ['B4', 'D5', 'G5', 'D5']],
      ],
      bassHits: 4,
      bassVolume: 0.3,
      leadWave: 'triangle',
      leadVolume: 0.1,
      leadSteps: 8,
      hatSteps: 4,
    }),
};
