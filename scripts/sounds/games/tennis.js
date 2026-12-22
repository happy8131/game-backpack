// 테니스 소리 → assets/sounds/games/tennis/
const { mix, tone } = require('../synth');

// ---- 테니스 배경음 (19-2c) ----
// 다른 게임과 다른 느낌: 사장조 128bpm, 가볍게 통통 튀는 "경기장" 분위기. 16마디 반복.
// 걷는 베이스(한 박에 한 음), 2·4박 손뼉, 마림바 같은 짧은 화음, 휘파람 같은 사인파 멜로디.
const BPM = 128;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

// 화음: 베이스 4음(한 박씩 걷기), 화음 3음
const CHORDS = {
  G: { bass: ['G2', 'B2', 'D3', 'B2'], triad: ['G4', 'B4', 'D5'] },
  Em: { bass: ['E2', 'G2', 'B2', 'G2'], triad: ['E4', 'G4', 'B4'] },
  C: { bass: ['C3', 'E3', 'G3', 'E3'], triad: ['E4', 'G4', 'C5'] },
  D: { bass: ['D3', 'F#3', 'A3', 'F#3'], triad: ['D4', 'F#4', 'A4'] },
  Am: { bass: ['A2', 'C3', 'E3', 'C3'], triad: ['A4', 'C5', 'E5'] },
};

// 마디마다 화음과 멜로디 [음, 박]. 'R'은 쉼표. 한 마디 = 4박
const SONG = [
  ['G', [['D5', 0.5], ['G5', 0.5], ['B5', 1], ['A5', 0.5], ['G5', 0.5], ['D5', 1]]],
  ['Em', [['E5', 0.5], ['G5', 0.5], ['B5', 1.5], ['A5', 0.5], ['G5', 1]]],
  ['C', [['E5', 0.5], ['G5', 0.5], ['C6', 1], ['B5', 0.5], ['A5', 0.5], ['G5', 1]]],
  ['D', [['F#5', 1], ['A5', 0.5], ['D6', 0.5], ['C6', 1], ['R', 1]]],
  ['G', [['B5', 0.5], ['A5', 0.5], ['G5', 0.5], ['B5', 0.5], ['D6', 1.5], ['R', 0.5]]],
  ['Em', [['G5', 0.5], ['B5', 0.5], ['E6', 1], ['D6', 0.5], ['B5', 0.5], ['G5', 1]]],
  ['Am', [['A5', 0.5], ['C6', 0.5], ['E6', 0.5], ['C6', 0.5], ['B5', 1], ['A5', 1]]],
  ['D', [['F#5', 0.5], ['G5', 0.5], ['A5', 0.5], ['B5', 0.5], ['C6', 1], ['A5', 1]]],
  ['C', [['G5', 1], ['E5', 0.5], ['G5', 0.5], ['C6', 1.5], ['R', 0.5]]],
  ['G', [['B5', 1], ['G5', 0.5], ['B5', 0.5], ['D6', 2]]],
  ['C', [['E6', 0.5], ['D6', 0.5], ['C6', 0.5], ['B5', 0.5], ['A5', 1], ['G5', 1]]],
  ['D', [['A5', 0.5], ['B5', 0.5], ['C6', 0.5], ['D6', 0.5], ['F#5', 2]]],
  ['Em', [['G5', 0.5], ['B5', 0.5], ['E6', 1], ['D6', 0.5], ['C6', 0.5], ['B5', 1]]],
  ['Am', [['C6', 0.5], ['B5', 0.5], ['A5', 0.5], ['E5', 0.5], ['A5', 1], ['C6', 1]]],
  ['D', [['D6', 0.5], ['C6', 0.5], ['B5', 0.5], ['A5', 0.5], ['F#5', 1], ['A5', 1]]],
  ['G', [['G5', 1.5], ['D5', 0.5], ['G5', 1], ['R', 1]]],
];

function tennisSong() {
  const parts = [];
  SONG.forEach(([name, melody], bar) => {
    const start = bar * BAR;
    const chord = CHORDS[name];
    for (let beat = 0; beat < 4; beat++) {
      const at = start + beat * BEAT;
      // 걷는 베이스: 한 박에 한 음, 짧게 끊어서 통통
      parts.push({ at, samples: tone({ note: chord.bass[beat], duration: BEAT * 0.55, type: 'triangle', volume: 0.3, release: 0.07 }) });
      // 마림바 같은 화음: 반 박 뒤에 짧게 "똑"
      for (const note of chord.triad) {
        parts.push({ at: at + BEAT / 2, samples: tone({ note, duration: 0.09, type: 'sine', volume: 0.05, release: 0.08 }) });
      }
      // 드럼: 1·3박 쿵(가볍게), 2·4박 손뼉
      if (beat % 2 === 0) {
        parts.push({ at, samples: tone({ freq: 120, toFreq: 50, duration: 0.12, type: 'sine', volume: 0.36, release: 0.07 }) });
      } else {
        parts.push({ at, samples: tone({ duration: 0.08, type: 'noise', lowpass: 0.8, volume: 0.15, release: 0.06, seed: 700 + bar * 4 + beat }) });
        parts.push({ at: at + 0.012, samples: tone({ duration: 0.06, type: 'noise', lowpass: 0.85, volume: 0.1, release: 0.05, seed: 900 + bar * 4 + beat }) });
      }
      // 박 사이 작은 하이햇
      parts.push({ at: at + BEAT / 2, samples: tone({ duration: 0.03, type: 'noise', lowpass: 0.95, volume: 0.04, release: 0.02, seed: 500 + bar * 4 + beat }) });
    }
    // 멜로디: 휘파람 같은 사인파 + 아주 작은 네모파로 또렷하게
    let beat = 0;
    for (const [note, length] of melody) {
      if (note !== 'R') {
        const at = start + beat * BEAT;
        const duration = length * BEAT * 0.85;
        parts.push({ at, samples: tone({ note, duration, type: 'sine', volume: 0.16, release: 0.08 }) });
        parts.push({ at, samples: tone({ note, duration, type: 'square', volume: 0.025, release: 0.06 }) });
      }
      beat += length;
    }
    if (Math.abs(beat - 4) > 1e-6) throw new Error(`테니스 배경음 ${bar + 1}마디가 4박이 아님: ${beat}`);
  });
  return mix(SONG.length * BAR, parts);
}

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

  music: () => tennisSong(),
};
