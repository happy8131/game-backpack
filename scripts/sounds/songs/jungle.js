// 정글 모험 배경음 두 곡 (2027-01-01, 직접 지은 가락)
// - 정글 곡: 레 도리안 108bpm 16마디. 마림바 반복 무늬 + 손북 + 피리 가락, 가운데 네 마디는 느긋하게
// - 대장 곡: 미 단조 144bpm 16마디. 낮은 북 + 쫓기는 베이스 + 나팔

const { flute, handDrum, horn, marimba, mixLoop, pluckBass, shaker, woodBlock } = require('../instruments');

// 다른 게임 배경음(0.15~0.17)과 비슷한 크기
const RMS = 0.15;

function checkBeats(name, bar, melody) {
  const total = melody.reduce((sum, [, beats]) => sum + beats, 0);
  if (Math.abs(total - 4) > 1e-6) throw new Error(`${name} ${bar + 1}마디가 4박이 아님: ${total}`);
}

// 화음: 베이스 [근음, 5음], 마림바 음 4개 (낮은 음부터)
const JUNGLE_CHORDS = {
  Dm: { bass: ['D3', 'A2'], notes: ['D4', 'F4', 'A4', 'D5'] },
  C: { bass: ['C3', 'G2'], notes: ['C4', 'E4', 'G4', 'C5'] },
  G: { bass: ['G2', 'D3'], notes: ['B3', 'D4', 'G4', 'B4'] },
  F: { bass: ['F2', 'C3'], notes: ['C4', 'F4', 'A4', 'C5'] },
  Am: { bass: ['A2', 'E3'], notes: ['C4', 'E4', 'A4', 'C5'] },
  Bb: { bass: ['A#2', 'F3'], notes: ['D4', 'F4', 'A#4', 'D5'] },
  A: { bass: ['A2', 'E3'], notes: ['C#4', 'E4', 'A4', 'C#5'] },
};

const JUNGLE_SONG = [
  ['Dm', [['A4', 0.5], ['D5', 0.5], ['F5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 1]]],
  ['C', [['E5', 1], ['G5', 0.5], ['E5', 0.5], ['C5', 1.5], ['R', 0.5]]],
  ['G', [['B4', 0.5], ['D5', 0.5], ['G5', 1], ['F5', 0.5], ['E5', 0.5], ['D5', 1]]],
  ['Dm', [['D5', 0.5], ['F5', 0.5], ['A5', 2], ['R', 1]]],
  ['F', [['C6', 1], ['A5', 0.5], ['F5', 0.5], ['A5', 1], ['G5', 1]]],
  ['C', [['G5', 0.5], ['E5', 0.5], ['C5', 1], ['E5', 0.5], ['F5', 0.5], ['G5', 1]]],
  ['G', [['D5', 0.5], ['G5', 0.5], ['B5', 1], ['A5', 0.5], ['G5', 0.5], ['D5', 1]]],
  ['Am', [['E5', 1.5], ['C5', 0.5], ['A4', 1], ['R', 1]]],
  // 숨 고르기: 피리는 길게, 북은 듬성듬성
  ['Bb', [['D5', 2], ['F5', 2]]],
  ['F', [['C5', 2], ['A4', 1], ['C5', 1]]],
  ['C', [['E5', 2], ['G5', 2]]],
  ['Dm', [['A5', 3], ['R', 1]]],
  // 다시 신나게 올라가 처음으로
  ['Bb', [['F5', 1], ['D5', 0.5], ['F5', 0.5], ['A#5', 2]]],
  ['C', [['G5', 1], ['E5', 0.5], ['G5', 0.5], ['C6', 2]]],
  ['Dm', [['D6', 1], ['C6', 0.5], ['A5', 0.5], ['F5', 1], ['D5', 1]]],
  ['A', [['E5', 0.5], ['C#5', 0.5], ['E5', 1], ['A5', 1], ['R', 1]]],
];

function jungleSong() {
  const beat = 60 / 108;
  const step = beat / 4;
  const parts = [];
  // 마림바 무늬: 3·3·2로 끊어 출렁이게. [16분음표 자리, 화음 음 번호]
  const pattern = [[0, 0], [2, 2], [3, 1], [6, 3], [8, 2], [10, 1], [11, 2], [14, 3]];
  JUNGLE_SONG.forEach(([name, melody], bar) => {
    checkBeats('정글 곡', bar, melody);
    const start = bar * beat * 4;
    const chord = JUNGLE_CHORDS[name];
    const calm = bar >= 8 && bar < 12;
    const at = (s) => start + s * step;
    pattern.forEach(([s, i]) => {
      if (calm && s % 4 === 3) return;
      parts.push({ at: at(s), samples: marimba(chord.notes[i], s === 0 ? 0.17 : 0.13), echo: [[step * 3, 0.16]] });
    });
    for (const [s, i] of calm ? [[0, 0], [8, 1]] : [[0, 0], [6, 0], [8, 1], [14, 1]]) {
      parts.push({ at: at(s), samples: pluckBass(chord.bass[i], 0.27) });
    }
    // 손북: 낮은 것과 높은 것이 주고받는다. 네 마디마다 끝에서 몰아친다
    const low = calm ? [0] : [0, 7, 10];
    const high = calm ? [12] : [4, 12, 14];
    const fill = bar % 4 === 3 && !calm;
    low.forEach((s) => parts.push({ at: at(s), samples: handDrum(150, 0.26, bar * 20 + s) }));
    high.forEach((s) => parts.push({ at: at(s), samples: handDrum(265, 0.17, bar * 20 + s + 9) }));
    if (fill) [11, 13, 15].forEach((s, i) => parts.push({ at: at(s), samples: handDrum(330 - i * 55, 0.16, bar + s) }));
    for (let s = 0; s < 16; s += calm ? 4 : 2) {
      parts.push({ at: at(s), samples: shaker(s % 4 === 2 ? 0.06 : 0.035, 500 + bar * 16 + s) });
    }
    if (!calm) [3, 9].forEach((s) => parts.push({ at: at(s), samples: woodBlock(s === 3 ? 980 : 760, 0.05) }));
    let position = 0;
    melody.forEach(([note, beats], i) => {
      if (note !== 'R') {
        parts.push({ at: start + position * beat, samples: flute(note, beats * beat * 0.92, 0.12, bar * 8 + i), echo: [[beat * 0.75, 0.2]] });
      }
      position += beats;
    });
  });
  return mixLoop(JUNGLE_SONG.length * beat * 4, parts, { rms: RMS });
}

// 대장 곡: 베이스는 근음 기준 반음 수로 쫓기듯 반복한다
const BOSS_BASS = { Em: ['E3', 'E3', 'G3', 'E3', 'A#3', 'A3', 'G3', 'E3'], C: ['C3', 'C3', 'E3', 'C3', 'G3', 'F3', 'E3', 'C3'], D: ['D3', 'D3', 'F#3', 'D3', 'A3', 'G3', 'F#3', 'D3'], B: ['B2', 'B2', 'D#3', 'B2', 'F#3', 'E3', 'D#3', 'B2'] };
const BOSS_SONG = [
  ['Em', [['R', 4]]],
  ['Em', [['R', 3], ['B4', 0.5], ['D5', 0.5]]],
  ['Em', [['E5', 1.5], ['G5', 0.5], ['F#5', 1], ['E5', 1]]],
  ['C', [['C5', 1], ['E5', 1], ['D5', 0.5], ['C5', 0.5], ['B4', 1]]],
  ['Em', [['E5', 1.5], ['G5', 0.5], ['A#5', 1], ['A5', 1]]],
  ['D', [['F#5', 1], ['A5', 1], ['D5', 2]]],
  ['Em', [['G5', 0.5], ['F#5', 0.5], ['E5', 1], ['B4', 1], ['E5', 1]]],
  ['B', [['D#5', 1], ['F#5', 1], ['B4', 2]]],
  ['C', [['E5', 1], ['G5', 1], ['C5', 1], ['E5', 1]]],
  ['D', [['F#5', 1], ['A5', 1], ['D5', 1], ['F#5', 1]]],
  ['Em', [['G5', 1], ['B5', 1], ['A#5', 0.5], ['A5', 0.5], ['G5', 1]]],
  ['Em', [['E5', 2], ['R', 2]]],
  ['C', [['G5', 1.5], ['E5', 0.5], ['C5', 2]]],
  ['D', [['A5', 1.5], ['F#5', 0.5], ['D5', 2]]],
  ['B', [['B5', 1], ['A5', 0.5], ['F#5', 0.5], ['D#5', 1], ['F#5', 1]]],
  ['B', [['B4', 0.5], ['D#5', 0.5], ['F#5', 0.5], ['A5', 0.5], ['B5', 1], ['R', 1]]],
];

function bossSong() {
  const beat = 60 / 144;
  const step = beat / 4;
  const parts = [];
  BOSS_SONG.forEach(([name, melody], bar) => {
    checkBeats('대장 곡', bar, melody);
    const start = bar * beat * 4;
    const at = (s) => start + s * step;
    BOSS_BASS[name].forEach((note, i) => parts.push({ at: at(i * 2), samples: pluckBass(note, i % 4 === 0 ? 0.3 : 0.22, 0.24) }));
    [0, 3, 6, 8, 11].forEach((s) => parts.push({ at: at(s), samples: handDrum(125, s % 8 === 0 ? 0.36 : 0.24, bar * 20 + s) }));
    [4, 12].forEach((s) => parts.push({ at: at(s), samples: handDrum(235, 0.26, bar * 20 + s + 7) }));
    if (bar % 4 === 3) [13, 14, 15].forEach((s, i) => parts.push({ at: at(s), samples: handDrum(300 - i * 60, 0.24, bar + s) }));
    for (let s = 0; s < 16; s += 2) parts.push({ at: at(s), samples: shaker(s % 4 === 2 ? 0.07 : 0.035, 900 + bar * 16 + s) });
    [2, 5, 10, 13].forEach((s) => parts.push({ at: at(s), samples: woodBlock(s % 2 ? 620 : 840, 0.07) }));
    let position = 0;
    for (const [note, beats] of melody) {
      if (note !== 'R') {
        parts.push({ at: start + position * beat, samples: horn(note, beats * beat * 0.88, 0.075), echo: [[beat * 0.5, 0.14]] });
        parts.push({ at: start + position * beat, samples: marimba(note, 0.09, 0.3) });
      }
      position += beats;
    }
  });
  return mixLoop(BOSS_SONG.length * beat * 4, parts, { rms: RMS });
}

module.exports = { jungleSong, bossSong };
