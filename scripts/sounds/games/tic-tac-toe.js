// 틱택토 소리 → assets/sounds/games/tic-tac-toe/
// 효과음(놓기, 승리 줄)은 12번 작업에서 추가한다.

const { composeLoop } = require('../music');

module.exports = {
  effects: {},

  // 느긋하고 편안한 곡: C - G - Am - F, 4분음표 사인파
  music: () =>
    composeLoop({
      bpm: 92,
      bars: [
        ['C3', ['E5', 'G5', 'C6', 'G5']],
        ['G2', ['D5', 'G5', 'B5', 'G5']],
        ['A2', ['C5', 'E5', 'A5', 'E5']],
        ['F2', ['C5', 'F5', 'A5', 'F5']],
        ['C3', ['G5', 'E5', 'C5', 'E5']],
        ['G2', ['B4', 'D5', 'G5', 'D5']],
        ['A2', ['A4', 'C5', 'E5', 'C5']],
        ['F2', ['A4', 'C5', 'F5', 'G5']],
      ],
      bassVolume: 0.3,
      leadWave: 'sine',
      leadVolume: 0.18,
      leadSteps: 4,
      hatSteps: 0,
    }),
};
