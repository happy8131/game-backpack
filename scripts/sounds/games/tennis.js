// 테니스 소리 → assets/sounds/games/tennis/
// 배경음은 19-2c에서 (지금은 없음)

const { mix, tone } = require('../synth');

module.exports = {
  effects: {
    // 라켓에 맞는 소리: 짧고 단단한 "퐁"
    hit: () =>
      mix(0.14, [
        { at: 0, samples: tone({ duration: 0.025, type: 'noise', lowpass: 0.7, volume: 0.45, release: 0.02, seed: 31 }) },
        { at: 0.002, samples: tone({ note: 'A4', toFreq: 300, duration: 0.09, type: 'triangle', volume: 0.42, release: 0.06 }) },
      ]),

    // 코트에 튀는 소리: 낮고 부드러운 "툭"
    bounce: () =>
      mix(0.1, [
        { at: 0, samples: tone({ duration: 0.03, type: 'noise', lowpass: 0.3, volume: 0.3, release: 0.025, seed: 32 }) },
        { at: 0, samples: tone({ note: 'D4', toFreq: 180, duration: 0.06, type: 'sine', volume: 0.35, release: 0.04 }) },
      ]),

    // 네트에 걸리는 소리: 그물이 흔들리는 "푸슥"
    net: () =>
      mix(0.25, [
        { at: 0, samples: tone({ duration: 0.2, type: 'noise', lowpass: 0.25, volume: 0.4, release: 0.15, seed: 33 }) },
        { at: 0, samples: tone({ note: 'G3', toFreq: 140, duration: 0.15, type: 'sine', volume: 0.25, release: 0.1 }) },
      ]),

    // 내가 점수를 땄을 때: 밝게 올라가는 두 음
    pointWon: () =>
      mix(0.32, [
        { at: 0, samples: tone({ note: 'C5', duration: 0.1, type: 'triangle', volume: 0.32, release: 0.06 }) },
        { at: 0.1, samples: tone({ note: 'G5', duration: 0.2, type: 'triangle', volume: 0.32, release: 0.14 }) },
      ]),

    // 매치 포인트 알림: 북소리 세 번 + 높은 음 (긴장감)
    matchPoint: () =>
      mix(0.7, [
        { at: 0, samples: tone({ note: 'C3', toFreq: 90, duration: 0.12, type: 'sine', volume: 0.45, release: 0.08 }) },
        { at: 0.14, samples: tone({ note: 'C3', toFreq: 90, duration: 0.12, type: 'sine', volume: 0.45, release: 0.08 }) },
        { at: 0.28, samples: tone({ note: 'C3', toFreq: 90, duration: 0.12, type: 'sine', volume: 0.5, release: 0.08 }) },
        { at: 0.42, samples: tone({ note: 'E5', duration: 0.24, type: 'triangle', volume: 0.3, release: 0.16 }) },
        { at: 0.42, samples: tone({ note: 'B5', duration: 0.24, type: 'sine', volume: 0.2, release: 0.16 }) },
      ]),

    // 점수를 잃었을 때: 낮게 내려가는 음
    pointLost: () =>
      mix(0.3, [{ at: 0, samples: tone({ note: 'E4', toFreq: 260, duration: 0.26, type: 'sine', volume: 0.35, release: 0.16 }) }]),
  },
};
