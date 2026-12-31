// 정글 모험 소리 → assets/sounds/games/jungle/
// 지금은 들이받기만 이 게임 소리다. 나머지는 19-3d에서 만들어 바꾼다 (src/games/jungle/sounds.ts)

const { mix, tone } = require('../synth');

module.exports = {
  effects: {
    // 멧돼지 들이받기: 묵직한 "쿵". 휴대폰 스피커는 아주 낮은 음을 못 내므로 200~400Hz 몸통 소리와 둔한 잡음을 겹친다
    ram: () =>
      mix(0.34, [
        { at: 0, samples: tone({ freq: 210, toFreq: 62, duration: 0.32, type: 'sine', volume: 0.44, attack: 0.002, release: 0.24 }) },
        { at: 0, samples: tone({ freq: 420, toFreq: 130, duration: 0.12, type: 'triangle', volume: 0.22, attack: 0.002, release: 0.09 }) },
        { at: 0, samples: tone({ duration: 0.13, type: 'noise', lowpass: 0.28, volume: 0.4, attack: 0.001, release: 0.11, seed: 71 }) },
      ]),
  },
};
