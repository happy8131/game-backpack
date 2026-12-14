// 틱택토 소리 → assets/sounds/games/tic-tac-toe/
// 배경음은 없음 (2026-12-14 결정: 게임과 어울리지 않아 뺌)

const { mix, sequence, tone } = require('../synth');

module.exports = {
  effects: {
    // X 놓기: 톡 + 높고 밝은 음
    placeX: () =>
      mix(0.14, [
        { at: 0, samples: tone({ duration: 0.025, type: 'noise', lowpass: 0.5, volume: 0.3, release: 0.02, seed: 21 }) },
        { at: 0.005, samples: tone({ note: 'C6', toFreq: 1318, duration: 0.11, type: 'triangle', volume: 0.35, release: 0.07 }) },
      ]),

    // O 놓기: 톡 + 조금 낮고 둥근 음
    placeO: () =>
      mix(0.14, [
        { at: 0, samples: tone({ duration: 0.025, type: 'noise', lowpass: 0.5, volume: 0.3, release: 0.02, seed: 22 }) },
        { at: 0.005, samples: tone({ note: 'G5', toFreq: 698, duration: 0.11, type: 'sine', volume: 0.45, release: 0.07 }) },
      ]),

    // 무승부: 같은 높이로 두 번 '통통'
    draw: () =>
      sequence([{ note: 'E5' }, { note: 'E5', duration: 0.22, release: 0.15 }], {
        gap: 0.14,
        duration: 0.1,
        type: 'triangle',
        volume: 0.35,
        release: 0.05,
      }),
  },
};
