// 악기 소리: 나무 건반(마림바)·피리·손북·씨앗 흔들개. 전자음 느낌이 덜 나게 배음과 줄어드는 모양을 악기처럼 만든다

const { SAMPLE_RATE, noteToFrequency, tone } = require('./synth');

// 배음을 겹쳐 치는 순간 가장 크고 스르르 줄어드는 소리. partials: [배수, 크기, 줄어드는 빠르기(초)]
function struck(freq, partials, duration, volume, attack = 0.002) {
  const length = Math.round(duration * SAMPLE_RATE);
  const out = new Float32Array(length);
  for (const [ratio, level, decay] of partials) {
    if (freq * ratio > SAMPLE_RATE * 0.45) continue;
    const step = (2 * Math.PI * freq * ratio) / SAMPLE_RATE;
    for (let i = 0; i < length; i++) {
      const t = i / SAMPLE_RATE;
      out[i] += Math.sin(step * i) * level * Math.exp(-t / decay);
    }
  }
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    out[i] *= volume * Math.min(1, t / attack) * Math.min(1, (duration - t) / 0.02);
  }
  return out;
}

// 나무 건반: 네 배 위 배음이 톡 하고 먼저 사라진다
const marimba = (note, volume = 0.2, duration = 0.5) =>
  struck(noteToFrequency(note), [[1, 1, 0.16], [3.93, 0.32, 0.05], [9.2, 0.1, 0.018]], duration, volume);

// 뜯는 베이스
const pluckBass = (note, volume = 0.3, duration = 0.45) =>
  struck(noteToFrequency(note), [[1, 1, 0.24], [2, 0.5, 0.15], [3, 0.26, 0.09], [4, 0.12, 0.05]], duration, volume, 0.004);

// 피리: 떨림이 조금 늦게 들어오고 숨소리가 섞인다
function flute(note, duration, volume = 0.13, seed = 1) {
  const freq = noteToFrequency(note);
  const length = Math.round(duration * SAMPLE_RATE);
  const breath = tone({ duration, type: 'noise', lowpass: 0.35, volume: 0.1, attack: 0.02, release: 0.05, seed });
  const out = new Float32Array(length);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const vibrato = Math.min(1, Math.max(0, (t - 0.12) / 0.2)) * 0.006 * Math.sin(2 * Math.PI * 5.4 * t);
    // 음 앞을 살짝 아래에서 끌어올린다
    const scoop = t < 0.04 ? 0.97 + 0.03 * (t / 0.04) : 1;
    phase += (2 * Math.PI * freq * scoop * (1 + vibrato)) / SAMPLE_RATE;
    const body = Math.sin(phase) + 0.3 * Math.sin(phase * 2) + 0.09 * Math.sin(phase * 3);
    const shape = Math.min(1, t / 0.03) * Math.min(1, (duration - t) / 0.06);
    out[i] = (body + breath[i]) * volume * Math.max(0, shape);
  }
  return out;
}

// 굵은 나팔 비슷한 소리 (보스 곡)
const horn = (note, duration, volume = 0.1) => {
  const freq = noteToFrequency(note);
  const length = Math.round(duration * SAMPLE_RATE);
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    // 처음에 밝았다가 둥글어진다
    const bright = 0.45 + 0.4 * Math.exp(-t / 0.12);
    let value = 0;
    for (let k = 1; k <= 7; k++) value += (Math.sin((2 * Math.PI * freq * k * i) / SAMPLE_RATE) * Math.pow(bright, k - 1)) / Math.sqrt(k);
    out[i] = value * volume * Math.min(1, t / 0.025) * Math.min(1, Math.max(0, (duration - t) / 0.07));
  }
  return out;
};

// 손북: 치는 순간 음이 조금 내려간다. 휴대폰 스피커에서도 들리게 200Hz 안팎
function handDrum(freq, volume = 0.3, seed = 1) {
  const body = tone({ freq: freq * 1.35, toFreq: freq * 0.85, duration: 0.17, type: 'sine', volume, attack: 0.001, release: 0.15 });
  const slap = tone({ duration: 0.025, type: 'noise', lowpass: 0.55, volume: volume * 0.55, attack: 0.001, release: 0.022, seed });
  for (let i = 0; i < slap.length; i++) body[i] += slap[i];
  return body;
}

// 씨앗 흔들개
const shaker = (volume = 0.05, seed = 1) =>
  tone({ duration: 0.05, type: 'noise', lowpass: 0.95, volume, attack: 0.012, release: 0.035, seed });

// 나무토막 "딱"
const woodBlock = (freq = 900, volume = 0.12) => struck(freq, [[1, 1, 0.03], [2.6, 0.4, 0.014]], 0.1, volume, 0.001);

// 되풀이 곡으로 섞기: 끝을 넘어간 여운은 처음으로 돌려 이음매가 끊기지 않는다. echo가 있으면 메아리도 같은 방식
function mixLoop(totalDuration, parts, { rms, peak = 0.9 } = {}) {
  const total = Math.round(totalDuration * SAMPLE_RATE);
  const out = new Float32Array(total);
  const add = (samples, start, gain) => {
    for (let i = 0; i < samples.length; i++) out[(start + i) % total] += samples[i] * gain;
  };
  for (const { at, samples, echo } of parts) {
    const start = Math.round(at * SAMPLE_RATE);
    add(samples, start, 1);
    if (echo) for (const [delay, gain] of echo) add(samples, start + Math.round(delay * SAMPLE_RATE), gain);
  }
  // 다른 게임 배경음과 크기를 맞추고, 튀는 곳만 부드럽게 누른다
  let sum = 0;
  for (const value of out) sum += value * value;
  const gain = rms ? rms / Math.sqrt(sum / total) : 1;
  for (let i = 0; i < total; i++) out[i] = peak * Math.tanh((out[i] * gain) / peak);
  return out;
}

module.exports = { struck, marimba, pluckBass, flute, horn, handDrum, shaker, woodBlock, mixLoop };
