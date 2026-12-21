// 숫자 밀기 퍼즐 소리 → assets/sounds/games/number-slide/
// 배경음은 없음 (다른 퍼즐과 같음)

const { mix, tone } = require('../synth');

module.exports = {
  effects: {
    // 조각을 밀었을 때: 나무 조각이 미끄러지는 짧은 소리
    slide: () =>
      mix(0.12, [
        { at: 0, samples: tone({ duration: 0.06, type: 'noise', lowpass: 0.35, volume: 0.35, release: 0.04, seed: 21 }) },
        { at: 0.005, samples: tone({ note: 'G4', toFreq: 330, duration: 0.07, type: 'triangle', volume: 0.22, release: 0.05 }) },
      ]),

    // 조각이 제자리에 들어갔을 때: 딸깍 + 맑은 두 음
    placed: () =>
      mix(0.22, [
        { at: 0, samples: tone({ duration: 0.04, type: 'noise', lowpass: 0.5, volume: 0.3, release: 0.03, seed: 22 }) },
        { at: 0.01, samples: tone({ note: 'E5', duration: 0.08, type: 'triangle', volume: 0.3, release: 0.05 }) },
        { at: 0.08, samples: tone({ note: 'A5', duration: 0.12, type: 'sine', volume: 0.32, release: 0.08 }) },
      ]),
  },
};
