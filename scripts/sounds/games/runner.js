// 러너 소리 → assets/sounds/games/runner/

const { mix, tone } = require('../synth');

// ---- 러너 배경음 (2026-12-20 사용자 요청 "돌려쓴 느낌, 경쾌하게") ----
// 다른 게임처럼 아르페지오 틀(composeLoop)을 쓰지 않고 따로 쓴 곡: 다장조 150bpm, 16마디 반복.
// 통통 튀는 베이스(근음·5음), 뒷박 화음, 따라 부를 수 있는 멜로디, 쿵·짝 드럼.
const BPM = 150;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

// 화음: 베이스 [근음, 5음], 뒷박 화음 3음
const CHORDS = {
  C: { bass: ['C3', 'G2'], triad: ['C4', 'E4', 'G4'] },
  G: { bass: ['G2', 'D3'], triad: ['B3', 'D4', 'G4'] },
  Am: { bass: ['A2', 'E3'], triad: ['A3', 'C4', 'E4'] },
  F: { bass: ['F2', 'C3'], triad: ['A3', 'C4', 'F4'] },
  Dm: { bass: ['D3', 'A2'], triad: ['A3', 'D4', 'F4'] },
};

// 마디마다 화음(반 마디씩 바뀌면 2개)과 멜로디 [음, 박]. 'R'은 쉼표. 한 마디 = 4박
const SONG = [
  [['C'], [['E5', 0.5], ['G5', 0.5], ['C6', 1], ['B5', 0.5], ['C6', 0.5], ['G5', 1]]],
  [['G'], [['D5', 0.5], ['G5', 0.5], ['B5', 1], ['A5', 0.5], ['B5', 0.5], ['G5', 1]]],
  [['Am'], [['C6', 0.5], ['B5', 0.5], ['A5', 0.5], ['E5', 0.5], ['A5', 1], ['C6', 1]]],
  [['F'], [['A5', 0.5], ['G5', 0.5], ['F5', 0.5], ['A5', 0.5], ['C6', 1.5], ['R', 0.5]]],
  [['C'], [['E5', 0.5], ['G5', 0.5], ['C6', 0.5], ['E6', 0.5], ['D6', 1], ['C6', 1]]],
  [['G'], [['B5', 0.5], ['D6', 0.5], ['G6', 1], ['F6', 0.5], ['E6', 0.5], ['D6', 1]]],
  [['F', 'G'], [['C6', 0.5], ['A5', 0.5], ['F5', 1], ['G5', 0.5], ['B5', 0.5], ['D6', 1]]],
  [['C'], [['C6', 1.5], ['G5', 0.5], ['C6', 1], ['R', 1]]],
  [['F'], [['A5', 1], ['C6', 0.5], ['A5', 0.5], ['F5', 1], ['A5', 1]]],
  [['C'], [['G5', 1], ['E5', 0.5], ['G5', 0.5], ['C6', 2]]],
  [['G'], [['B5', 0.5], ['A5', 0.5], ['G5', 0.5], ['A5', 0.5], ['B5', 1], ['D6', 1]]],
  [['C'], [['C6', 0.5], ['B5', 0.5], ['C6', 0.5], ['D6', 0.5], ['E6', 2]]],
  [['F'], [['F6', 0.5], ['E6', 0.5], ['D6', 0.5], ['C6', 0.5], ['A5', 1], ['C6', 1]]],
  [['C'], [['E6', 0.5], ['D6', 0.5], ['C6', 0.5], ['G5', 0.5], ['E5', 1], ['G5', 1]]],
  [['Dm', 'G'], [['D6', 0.5], ['F6', 0.5], ['E6', 0.5], ['D6', 0.5], ['B5', 0.5], ['D6', 0.5], ['G6', 1]]],
  [['G'], [['G5', 0.5], ['A5', 0.5], ['B5', 0.5], ['D6', 0.5], ['G6', 1], ['R', 1]]],
];

function runnerSong() {
  const parts = [];
  SONG.forEach(([chords, melody], bar) => {
    const start = bar * BAR;
    // 8분음표 8칸: 반 마디마다 화음이 바뀔 수 있다
    for (let step = 0; step < 8; step++) {
      const at = start + step * (BEAT / 2);
      const chord = CHORDS[chords[chords.length > 1 && step >= 4 ? 1 : 0]];
      // 베이스: 박마다 근음·5음 번갈아 짧게 (통통), 4번째 박 뒤에 한 번 더
      if (step % 2 === 0 || step === 7) {
        const note = chord.bass[(step >> 1) % 2];
        parts.push({ at, samples: tone({ note, duration: BEAT * 0.4, type: 'triangle', volume: 0.32, release: 0.06 }) });
      }
      // 뒷박 화음 (경쾌한 "짠")
      if (step % 2 === 1) {
        for (const note of chord.triad) {
          parts.push({ at, samples: tone({ note, duration: BEAT * 0.22, type: 'square', volume: 0.022, release: 0.04 }) });
        }
      }
      // 드럼: 1·3박 쿵, 2·4박 짝, 뒷박 하이햇
      if (step === 0 || step === 4) {
        parts.push({ at, samples: tone({ freq: 140, toFreq: 45, duration: 0.14, type: 'sine', volume: 0.42, release: 0.08 }) });
      }
      if (step === 2 || step === 6) {
        parts.push({ at, samples: tone({ duration: 0.11, type: 'noise', lowpass: 0.65, volume: 0.17, release: 0.08, seed: bar * 8 + step }) });
      }
      if (step % 2 === 1) {
        parts.push({ at, samples: tone({ duration: 0.035, type: 'noise', lowpass: 0.95, volume: 0.05, release: 0.025, seed: 300 + bar * 8 + step }) });
      }
    }
    // 멜로디: 네모파 + 한 옥타브 아래 세모파로 두툼하게, 음 끝을 살짝 끊어 통통 튀게
    let beat = 0;
    for (const [note, length] of melody) {
      if (note !== 'R') {
        const at = start + beat * BEAT;
        const duration = length * BEAT * 0.82;
        parts.push({ at, samples: tone({ note, duration, type: 'square', volume: 0.075, release: 0.06 }) });
        const lower = note.replace(/\d$/, (octave) => String(Number(octave) - 1));
        parts.push({ at, samples: tone({ note: lower, duration, type: 'triangle', volume: 0.06, release: 0.06 }) });
      }
      beat += length;
    }
    if (Math.abs(beat - 4) > 1e-6) throw new Error(`러너 배경음 ${bar + 1}마디가 4박이 아님: ${beat}`);
  });
  return mix(SONG.length * BAR, parts);
}

module.exports = {
  effects: {
    // 점프
    jump: () =>
      tone({ freq: 300, toFreq: 750, duration: 0.14, type: 'square', volume: 0.2, release: 0.05 }),

    // 스프링 발판: 위로 휘어 오르는 "뾰옹"
    spring: () =>
      tone({ freq: 220, toFreq: 1100, duration: 0.28, type: 'sine', volume: 0.3, release: 0.1 }),

    // 물에 빠짐: 첨벙
    splash: () =>
      mix(0.4, [
        { at: 0, samples: tone({ duration: 0.35, type: 'noise', lowpass: 0.35, volume: 0.4, attack: 0.005, release: 0.25, seed: 21 }) },
        { at: 0, samples: tone({ freq: 400, toFreq: 120, duration: 0.25, type: 'sine', volume: 0.2, release: 0.15 }) },
      ]),

    // 동전 줍기: 짧고 밝은 두 음 (자주 나므로 작게)
    coin: () =>
      mix(0.12, [
        { at: 0, samples: tone({ freq: 1320, duration: 0.05, type: 'square', volume: 0.09, release: 0.02 }) },
        { at: 0.045, samples: tone({ freq: 1760, duration: 0.07, type: 'square', volume: 0.08, release: 0.04 }) },
      ]),

    // 장애물에 부딪힘
    hit: () =>
      mix(0.16, [
        { at: 0, samples: tone({ duration: 0.14, type: 'noise', lowpass: 0.5, volume: 0.45, release: 0.1, seed: 3 }) },
        { at: 0, samples: tone({ freq: 180, toFreq: 90, duration: 0.16, type: 'square', volume: 0.2, release: 0.1 }) },
      ]),

    // ---- 러너 개편 2 (2026-12-20 18-5f) ----

    // 도토리 던지기: 짧게 휙 (자주 나므로 작게)
    throw: () =>
      tone({ duration: 0.09, type: 'noise', lowpass: 0.6, volume: 0.16, attack: 0.005, release: 0.06, seed: 41 }),

    // 몹 잡기: 통통 튀며 올라가는 "뽁"
    defeat: () =>
      mix(0.22, [
        { at: 0, samples: tone({ freq: 520, toFreq: 980, duration: 0.09, type: 'square', volume: 0.14, release: 0.04 }) },
        { at: 0.07, samples: tone({ freq: 1180, duration: 0.11, type: 'triangle', volume: 0.14, release: 0.07 }) },
      ]),

    // 장애물에 부딪혀 휘청: 둔하게 "쿵"
    stumble: () =>
      mix(0.22, [
        { at: 0, samples: tone({ freq: 140, toFreq: 70, duration: 0.18, type: 'sine', volume: 0.35, release: 0.12 }) },
        { at: 0, samples: tone({ duration: 0.1, type: 'noise', lowpass: 0.3, volume: 0.25, release: 0.08, seed: 17 }) },
      ]),

    // 아이템(전기자전거·번개 운동화) 얻기: 빠르게 오르는 네 음
    item: () =>
      mix(0.42, [523, 659, 784, 1047].map((freq, i) => ({
        at: i * 0.065,
        samples: tone({ freq, duration: 0.12, type: 'square', volume: 0.12, release: 0.06 }),
      }))),

    // 보스 등장: 낮게 울리는 북 두 번과 높은 경고음
    bossAppear: () =>
      mix(1.0, [
        { at: 0, samples: tone({ freq: 90, toFreq: 55, duration: 0.3, type: 'sine', volume: 0.45, release: 0.2 }) },
        { at: 0.35, samples: tone({ freq: 90, toFreq: 55, duration: 0.3, type: 'sine', volume: 0.45, release: 0.2 }) },
        { at: 0.2, samples: tone({ freq: 660, duration: 0.18, type: 'square', volume: 0.1, release: 0.05 }) },
        { at: 0.55, samples: tone({ freq: 880, duration: 0.3, type: 'square', volume: 0.1, release: 0.12 }) },
      ]),

    // 보스 맞힘: 짧고 단단한 "탁"
    bossHit: () =>
      mix(0.14, [
        { at: 0, samples: tone({ freq: 320, toFreq: 160, duration: 0.1, type: 'square', volume: 0.18, release: 0.06 }) },
        { at: 0, samples: tone({ duration: 0.06, type: 'noise', lowpass: 0.7, volume: 0.2, release: 0.04, seed: 5 }) },
      ]),

    // 박쥐 경고: 높은 찍찍 두 번
    batWarn: () =>
      mix(0.4, [
        { at: 0, samples: tone({ freq: 2400, toFreq: 3200, duration: 0.07, type: 'square', volume: 0.12, release: 0.04 }) },
        { at: 0.12, samples: tone({ freq: 2400, toFreq: 3400, duration: 0.08, type: 'square', volume: 0.12, release: 0.05 }) },
      ]),
    // 보스 쓰러뜨림: 크게 터진 뒤 밝게 오르는 화음
    bossDefeat: () =>
      mix(1.3, [
        { at: 0, samples: tone({ duration: 0.5, type: 'noise', lowpass: 0.4, volume: 0.4, attack: 0.005, release: 0.4, seed: 29 }) },
        { at: 0, samples: tone({ freq: 160, toFreq: 50, duration: 0.45, type: 'sine', volume: 0.35, release: 0.3 }) },
        ...[523, 659, 784, 1047].map((freq, i) => ({
          at: 0.45 + i * 0.1,
          samples: tone({ freq, duration: 0.3, type: 'triangle', volume: 0.16, release: 0.2 }),
        })),
      ]),
  },

  // 신나게 달리는 곡: F - G - Em - Am, 달리는 베이스와 16분음표
  music: () => runnerSong(),
};
