// 불 끄기 퍼즐 소리 → assets/sounds/games/lights-off/
// 효과음(불 켜짐/꺼짐)은 11번 작업에서 추가한다.

const { composeLoop } = require('../music');

module.exports = {
  effects: {},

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
