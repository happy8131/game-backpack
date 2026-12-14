// 불 끄기 퍼즐 소리 → assets/sounds/games/lights-off/

const { composeLoop } = require('../music');
const { mix, tone } = require('../synth');

module.exports = {
  effects: {
    // 누른 뒤 켜진 불이 늘었을 때: 딸깍 + 밝게 올라가는 음
    lightOn: () =>
      mix(0.16, [
        { at: 0, samples: tone({ duration: 0.03, type: 'noise', lowpass: 0.6, volume: 0.3, release: 0.02, seed: 11 }) },
        { at: 0.01, samples: tone({ note: 'E5', toFreq: 1046, duration: 0.14, type: 'triangle', volume: 0.32, release: 0.08 }) },
      ]),

    // 누른 뒤 켜진 불이 줄었거나 같을 때: 딸깍 + 부드럽게 내려가는 음
    lightOff: () =>
      mix(0.16, [
        { at: 0, samples: tone({ duration: 0.03, type: 'noise', lowpass: 0.6, volume: 0.3, release: 0.02, seed: 12 }) },
        { at: 0.01, samples: tone({ note: 'C5', toFreq: 392, duration: 0.14, type: 'sine', volume: 0.4, release: 0.08 }) },
      ]),
  },

  // 생각하기 좋은 잔잔한 곡: Am - F - C - G, 사인파 8분음표, 박자 소리 없음
  music: () =>
    composeLoop({
      bpm: 80,
      bars: [
        ['A2', ['A4', 'C5', 'E5', 'C5']],
        ['F2', ['F4', 'A4', 'C5', 'A4']],
        ['C3', ['G4', 'C5', 'E5', 'C5']],
        ['G2', ['G4', 'B4', 'D5', 'B4']],
        ['A2', ['E5', 'C5', 'A4', 'C5']],
        ['F2', ['C5', 'A4', 'F4', 'A4']],
        ['C3', ['E5', 'G5', 'C5', 'G4']],
        ['E2', ['G#4', 'B4', 'E5', 'B4']],
      ],
      bassWave: 'sine',
      bassVolume: 0.35,
      leadWave: 'sine',
      leadVolume: 0.14,
      hatSteps: 0,
    }),
};
