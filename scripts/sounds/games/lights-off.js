// 불 끄기 퍼즐 소리 → assets/sounds/games/lights-off/
// 배경음은 없음 (2026-12-14 결정)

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
};
