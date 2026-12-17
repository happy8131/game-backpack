// 로드 레이서 소리 → assets/sounds/games/road-racer/

const { SAMPLE_RATE, mix, tone } = require('../synth');

// 경주 소리 반복 (배경음 대신, 2026-12-18 사용자 요청, 같은 날 더 크게 약 1.6배): 엔진 소리 + 도로 바람 소리 + 가끔 옆을 지나가는 차.
// 반복 길이에 엔진 떨림·바람 소리가 딱 맞게 이어지도록 만든다 (끝과 처음이 끊기지 않음)
const LOOP_SECONDS = 8;

function raceAmbience() {
  const length = LOOP_SECONDS * SAMPLE_RATE;
  const out = new Float32Array(length);
  // 엔진: 92Hz 근처에서 4초마다 살짝 오르내림 (8초에 정확히 두 번이라 이음매가 없다). 톱니파 + 2배음을 부드럽게 거른다
  // 거르기 상태가 처음과 끝에서 같도록 두 번 돌려 두 번째 것을 쓴다
  let smooth = 0;
  for (let pass = 0; pass < 2; pass++) {
    let phase = 0;
    for (let i = 0; i < length; i++) {
      const t = i / SAMPLE_RATE;
      const freq = 92 + 6 * Math.sin((2 * Math.PI * t) / 4);
      phase = (phase + freq / SAMPLE_RATE) % 1;
      const raw = (2 * phase - 1) * 0.7 + (phase < 0.5 ? 1 : -1) * 0.15 + Math.sin(4 * Math.PI * phase) * 0.25;
      smooth += 0.18 * (raw - smooth);
      if (pass === 1) out[i] += smooth * 0.5;
    }
  }
  // 도로 바람 소리: 같은 잡음을 두 번 걸러 두 번째 것을 써서 끝과 처음이 이어지게 한다
  let seed = 7;
  const noise = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    noise[i] = (seed / 0x7fffffff) * 2 - 1;
  }
  let wind = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < length; i++) {
      wind += 0.06 * (noise[i] - wind);
      if (pass === 1) out[i] += wind * 0.8;
    }
  }
  // 옆을 지나가는 차 두 대: 다가오며 커졌다가 멀어지며 낮아지는 "부우웅"
  const passBy = (at, seedValue) =>
    mix(1.4, [
      { at: 0, samples: tone({ freq: 170, toFreq: 110, duration: 1.3, type: 'saw', volume: 0.11, attack: 0.55, release: 0.7 }) },
      { at: 0, samples: tone({ duration: 1.3, type: 'noise', lowpass: 0.12, volume: 0.4, attack: 0.55, release: 0.7, seed: seedValue }) },
    ]).map((value, index) => ({ index: Math.round(at * SAMPLE_RATE) + index, value }));
  for (const sample of [...passBy(1.8, 51), ...passBy(5.4, 52)]) {
    if (sample.index < length) out[sample.index] += sample.value;
  }
  return out;
}

module.exports = {
  effects: {
    // 출발 세기 3, 2, 1: 낮은 "삐"
    count: () => tone({ freq: 660, duration: 0.18, type: 'square', volume: 0.16, release: 0.06 }),

    // 출발!: 높고 긴 "삐-"
    go: () => tone({ freq: 1320, duration: 0.45, type: 'square', volume: 0.16, release: 0.15 }),

    // 부스터 캔 쓰기: 아래에서 위로 솟는 "슈웅"과 바람 소리
    boost: () =>
      mix(0.6, [
        { at: 0, samples: tone({ freq: 180, toFreq: 720, duration: 0.5, type: 'saw', volume: 0.12, release: 0.2 }) },
        { at: 0, samples: tone({ duration: 0.55, type: 'noise', lowpass: 0.35, volume: 0.22, attack: 0.05, release: 0.25, seed: 41 }) },
      ]),

    // 부스터 발판: 짧고 가벼운 "슝"
    pad: () =>
      mix(0.3, [
        { at: 0, samples: tone({ freq: 400, toFreq: 1100, duration: 0.22, type: 'triangle', volume: 0.2, release: 0.1 }) },
        { at: 0, samples: tone({ duration: 0.25, type: 'noise', lowpass: 0.4, volume: 0.12, attack: 0.03, release: 0.12, seed: 42 }) },
      ]),

    // 캔 줍기: 밝은 두 음 "띠링"
    can: () =>
      mix(0.24, [
        { at: 0, samples: tone({ freq: 988, duration: 0.08, type: 'square', volume: 0.12, release: 0.04 }) },
        { at: 0.07, samples: tone({ freq: 1480, duration: 0.14, type: 'square', volume: 0.12, release: 0.07 }) },
      ]),

    // 고깔에 부딪힘: 플라스틱 "툭"
    hitCone: () =>
      mix(0.18, [
        { at: 0, samples: tone({ freq: 420, toFreq: 180, duration: 0.12, type: 'triangle', volume: 0.3, release: 0.06 }) },
        { at: 0, samples: tone({ duration: 0.08, type: 'noise', lowpass: 0.5, volume: 0.15, release: 0.05, seed: 43 }) },
      ]),

    // 기름에 미끄러짐: 타이어 "끼익"
    hitOil: () =>
      mix(0.5, [
        { at: 0, samples: tone({ freq: 1700, toFreq: 1300, duration: 0.45, type: 'saw', volume: 0.06, attack: 0.02, release: 0.2 }) },
        { at: 0, samples: tone({ duration: 0.45, type: 'noise', lowpass: 0.8, volume: 0.1, attack: 0.02, release: 0.2, seed: 44 }) },
      ]),

    // 트럭에 부딪힘: 둔탁하고 큰 "쾅"
    hitTruck: () =>
      mix(0.45, [
        { at: 0, samples: tone({ freq: 140, toFreq: 50, duration: 0.35, type: 'square', volume: 0.25, release: 0.2 }) },
        { at: 0, samples: tone({ duration: 0.4, type: 'noise', lowpass: 0.15, volume: 0.4, release: 0.25, seed: 45 }) },
      ]),

    // 차끼리 부딪힘: 짧은 "퉁"
    bump: () =>
      mix(0.14, [
        { at: 0, samples: tone({ freq: 220, toFreq: 120, duration: 0.1, type: 'triangle', volume: 0.3, release: 0.05 }) },
        { at: 0, samples: tone({ duration: 0.06, type: 'noise', lowpass: 0.2, volume: 0.15, release: 0.04, seed: 46 }) },
      ]),

    // 추월 (순위가 올라감): 빠르게 오르는 세 음
    overtake: () =>
      mix(0.26, [
        { at: 0, samples: tone({ freq: 784, duration: 0.06, type: 'square', volume: 0.1, release: 0.03 }) },
        { at: 0.06, samples: tone({ freq: 988, duration: 0.06, type: 'square', volume: 0.1, release: 0.03 }) },
        { at: 0.12, samples: tone({ freq: 1319, duration: 0.12, type: 'square', volume: 0.1, release: 0.06 }) },
      ]),

    // 길 밖으로 나감: 낮게 덜덜거리는 소리
    offRoad: () => tone({ duration: 0.3, type: 'noise', lowpass: 0.08, volume: 0.35, attack: 0.02, release: 0.15, seed: 47 }),

    // 4위 아래로 결승: 차분하게 내려앉는 세 음 (3위 안은 공통 클리어음)
    finish: () =>
      mix(0.7, [
        { at: 0, samples: tone({ freq: 784, duration: 0.15, type: 'triangle', volume: 0.2, release: 0.08 }) },
        { at: 0.15, samples: tone({ freq: 659, duration: 0.15, type: 'triangle', volume: 0.2, release: 0.08 }) },
        { at: 0.3, samples: tone({ freq: 784, duration: 0.35, type: 'triangle', volume: 0.2, release: 0.2 }) },
      ]),
  },

  // 배경음 자리에 넣는 경주 소리 (엔진·바람·지나가는 차)
  music: () => raceAmbience(),
};
