#!/usr/bin/env node

/**
 * 효과음과 배경음을 코드로 합성해서 assets/sounds/*.wav 로 저장한다.
 * 외부 소재를 쓰지 않으므로 라이선스 확인이 필요 없다.
 *
 * 실행: npm run sounds
 * 소리를 바꾸려면 아래 SOUNDS의 정의를 고친 뒤 다시 실행하고, 만들어진 wav를 커밋한다.
 * 새 소리를 추가하면 src/feedback/sounds.ts 의 목록에도 추가한다.
 */

const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 22050;
const OUTPUT_DIR = path.join(__dirname, '..', 'assets', 'sounds');

// ---------- 기본 도구 ----------

// 같은 결과가 나오도록 고정 시드 난수를 쓴다 (다시 만들어도 파일이 바뀌지 않음)
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// 음 이름(C4, A#5 등)을 주파수로 바꾼다
function noteToFrequency(note) {
  const match = /^([A-G])(#?)(\d)$/.exec(note);
  if (!match) throw new Error(`잘못된 음 이름: ${note}`);
  const semitones = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const offset = semitones[match[1]] + (match[2] ? 1 : 0) + (Number(match[3]) - 4) * 12;
  return 440 * Math.pow(2, offset / 12);
}

// 파형 한 주기 안의 위치(0~1)를 -1~1 값으로 바꾼다
function waveValue(type, phase) {
  switch (type) {
    case 'sine':
      return Math.sin(phase * 2 * Math.PI);
    case 'square':
      return phase < 0.5 ? 1 : -1;
    case 'triangle':
      return 1 - 4 * Math.abs(phase - 0.5);
    case 'saw':
      return 2 * phase - 1;
    default:
      throw new Error(`알 수 없는 파형: ${type}`);
  }
}

/**
 * 음 하나를 만든다.
 * - freq: 시작 주파수(Hz), toFreq: 끝 주파수(주어지면 미끄러지듯 바뀜)
 * - type: sine | square | triangle | saw | noise
 * - attack/release: 소리가 커지고 작아지는 시간(초), 딱 끊기는 잡음을 막는다
 * - lowpass: 0~1, 작을수록 노이즈가 둔탁해짐 (noise에만 사용)
 */
function tone({
  freq = 440,
  toFreq,
  duration,
  type = 'sine',
  volume = 0.5,
  attack = 0.005,
  release = 0.05,
  lowpass = 1,
  seed = 1,
}) {
  const length = Math.round(duration * SAMPLE_RATE);
  const samples = new Float32Array(length);
  const random = createRandom(seed);
  let phase = 0;
  let filtered = 0;
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const progress = i / length;
    // 주파수는 지수 곡선으로 바꿔야 귀에 고르게 들린다
    const currentFreq = toFreq ? freq * Math.pow(toFreq / freq, progress) : freq;
    let value;
    if (type === 'noise') {
      filtered += lowpass * (random() * 2 - 1 - filtered);
      value = filtered;
    } else {
      phase = (phase + currentFreq / SAMPLE_RATE) % 1;
      value = waveValue(type, phase);
    }
    const fadeIn = attack > 0 ? Math.min(1, t / attack) : 1;
    const fadeOut = release > 0 ? Math.min(1, (duration - t) / release) : 1;
    samples[i] = value * volume * Math.max(0, Math.min(fadeIn, fadeOut));
  }
  return samples;
}

// 여러 소리를 정해진 시작 시간(초)에 겹쳐 넣는다
function mix(totalDuration, parts) {
  const out = new Float32Array(Math.round(totalDuration * SAMPLE_RATE));
  for (const { at, samples } of parts) {
    const start = Math.round(at * SAMPLE_RATE);
    for (let i = 0; i < samples.length && start + i < out.length; i++) {
      out[start + i] += samples[i];
    }
  }
  return out;
}

// 음을 차례대로 이어 붙인다 (gap: 음 사이 간격, 초)
function sequence(notes, { gap, ...options }) {
  const parts = notes.map((note, index) => ({
    at: index * gap,
    samples: tone({ ...options, ...note, freq: noteToFrequency(note.note) }),
  }));
  const last = notes[notes.length - 1];
  const total = (notes.length - 1) * gap + (last.duration ?? options.duration);
  return mix(total, parts);
}

// 16비트 모노 WAV 파일로 저장한다
function writeWav(fileName, samples) {
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // fmt 청크 크기
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // 모노
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // 초당 바이트
  buffer.writeUInt16LE(2, 32); // 샘플당 바이트
  buffer.writeUInt16LE(16, 34); // 비트 수
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    // 겹친 소리가 1을 넘으면 깨지므로 잘라 낸다
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUTPUT_DIR, fileName), buffer);
  return buffer.length;
}

// ---------- 효과음 정의 ----------

const SOUNDS = {
  // 버튼, 칸 누르기
  tap: () => tone({ freq: 880, duration: 0.05, type: 'sine', volume: 0.5, release: 0.04 }),

  // 카드 뒤집기: 짧은 바람 소리 + 올라가는 음
  flip: () =>
    mix(0.12, [
      { at: 0, samples: tone({ duration: 0.09, type: 'noise', lowpass: 0.25, volume: 0.35, release: 0.07, seed: 7 }) },
      { at: 0, samples: tone({ freq: 500, toFreq: 900, duration: 0.08, type: 'triangle', volume: 0.3 }) },
    ]),

  // 짝 맞춤, 정답
  match: () =>
    sequence([{ note: 'C6' }, { note: 'E6' }, { note: 'G6', duration: 0.18 }], {
      gap: 0.07,
      duration: 0.09,
      type: 'triangle',
      volume: 0.45,
      release: 0.06,
    }),

  // 틀림, 짝이 아님
  mismatch: () =>
    tone({ freq: 220, toFreq: 150, duration: 0.2, type: 'square', volume: 0.22, release: 0.08 }),

  // 스테이지 클리어 팡파르
  clear: () =>
    sequence(
      [
        { note: 'C5' },
        { note: 'E5' },
        { note: 'G5' },
        { note: 'C6', duration: 0.45, release: 0.3 },
      ],
      { gap: 0.11, duration: 0.12, type: 'square', volume: 0.22, release: 0.05 },
    ),

  // 실패, 게임 오버
  fail: () =>
    sequence([{ note: 'G4' }, { note: 'D#4' }, { note: 'C4', duration: 0.4, release: 0.3 }], {
      gap: 0.16,
      duration: 0.17,
      type: 'triangle',
      volume: 0.45,
      release: 0.06,
    }),

  // 별 하나 획득
  star: () =>
    mix(0.25, [
      { at: 0, samples: tone({ freq: noteToFrequency('E6'), duration: 0.08, type: 'sine', volume: 0.4 }) },
      { at: 0.06, samples: tone({ freq: noteToFrequency('B6'), duration: 0.19, type: 'sine', volume: 0.4, release: 0.15 }) },
    ]),

  // 점프
  jump: () =>
    tone({ freq: 300, toFreq: 750, duration: 0.14, type: 'square', volume: 0.2, release: 0.05 }),

  // 총알 발사 (자주 나므로 작고 짧게)
  shoot: () =>
    tone({ freq: 1400, toFreq: 500, duration: 0.07, type: 'square', volume: 0.12, release: 0.03 }),

  // 부딪힘, 피격
  hit: () =>
    mix(0.16, [
      { at: 0, samples: tone({ duration: 0.14, type: 'noise', lowpass: 0.5, volume: 0.45, release: 0.1, seed: 3 }) },
      { at: 0, samples: tone({ freq: 180, toFreq: 90, duration: 0.16, type: 'square', volume: 0.2, release: 0.1 }) },
    ]),

  // 폭발 (적 격추, 보스 처치)
  explosion: () =>
    mix(0.6, [
      { at: 0, samples: tone({ duration: 0.6, type: 'noise', lowpass: 0.12, volume: 0.8, attack: 0.002, release: 0.5, seed: 11 }) },
      { at: 0, samples: tone({ freq: 120, toFreq: 40, duration: 0.4, type: 'sine', volume: 0.4, release: 0.3 }) },
    ]),
};

// ---------- 배경음 정의 ----------

// 밝은 8마디 반복 곡 (끝과 처음이 자연스럽게 이어지도록 마디 길이에 딱 맞춤)
function backgroundMusic() {
  const bpm = 112;
  const beat = 60 / bpm;
  const eighth = beat / 2;
  // 코드 진행: C - Am - F - G 를 두 번
  const chords = [
    ['C3', ['C5', 'E5', 'G5', 'E5']],
    ['A2', ['A4', 'C5', 'E5', 'C5']],
    ['F2', ['F4', 'A4', 'C5', 'A4']],
    ['G2', ['G4', 'B4', 'D5', 'B4']],
    ['C3', ['E5', 'G5', 'C6', 'G5']],
    ['A2', ['E5', 'A5', 'C6', 'A5']],
    ['F2', ['F5', 'A5', 'C6', 'A5']],
    ['G2', ['D5', 'G5', 'B5', 'D5']],
  ];
  const barLength = beat * 4;
  const parts = [];
  chords.forEach(([bass, arpeggio], bar) => {
    const barStart = bar * barLength;
    // 베이스: 한 마디에 두 번
    for (let i = 0; i < 2; i++) {
      parts.push({
        at: barStart + i * beat * 2,
        samples: tone({ freq: noteToFrequency(bass), duration: beat * 1.8, type: 'triangle', volume: 0.35, release: 0.15 }),
      });
    }
    // 아르페지오: 8분음표 8개
    for (let i = 0; i < 8; i++) {
      parts.push({
        at: barStart + i * eighth,
        samples: tone({ freq: noteToFrequency(arpeggio[i % 4]), duration: eighth * 0.9, type: 'square', volume: 0.07, release: 0.06 }),
      });
    }
    // 박자감: 매 박 짧은 하이햇
    for (let i = 0; i < 4; i++) {
      parts.push({
        at: barStart + i * beat,
        samples: tone({ duration: 0.04, type: 'noise', lowpass: 0.9, volume: i % 2 === 0 ? 0.08 : 0.05, release: 0.03, seed: bar * 4 + i + 100 }),
      });
    }
  });
  return mix(chords.length * barLength, parts);
}

// ---------- 저장 ----------

function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const outputs = [
    ...Object.entries(SOUNDS).map(([name, make]) => [`${name}.wav`, make()]),
    ['bgm-main.wav', backgroundMusic()],
  ];
  for (const [fileName, samples] of outputs) {
    const bytes = writeWav(fileName, samples);
    const seconds = (samples.length / SAMPLE_RATE).toFixed(2);
    console.log(`${fileName.padEnd(16)} ${seconds}초  ${(bytes / 1024).toFixed(1)}KB`);
  }
}

main();
