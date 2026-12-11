// 소리 합성 기본 도구: 음 하나 만들기, 겹치기, 이어 붙이기

const SAMPLE_RATE = 22050;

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
 * - freq: 시작 주파수(Hz) 또는 note: 음 이름, toFreq: 끝 주파수(주어지면 미끄러지듯 바뀜)
 * - type: sine | square | triangle | saw | noise
 * - attack/release: 소리가 커지고 작아지는 시간(초), 딱 끊기는 잡음을 막는다
 * - lowpass: 0~1, 작을수록 노이즈가 둔탁해짐 (noise에만 사용)
 */
function tone({
  note,
  freq = note ? noteToFrequency(note) : 440,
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

// 음을 차례대로 이어 붙인다 (gap: 음 사이 간격, 초). 각 음의 값이 공통 옵션보다 우선한다.
function sequence(notes, { gap, ...options }) {
  const parts = notes.map((note, index) => ({
    at: index * gap,
    samples: tone({ ...options, ...note }),
  }));
  const last = notes[notes.length - 1];
  const total = (notes.length - 1) * gap + (last.duration ?? options.duration);
  return mix(total, parts);
}

module.exports = { SAMPLE_RATE, noteToFrequency, tone, mix, sequence };
